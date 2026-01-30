#!/usr/bin/env python3
"""
PREVENT-AI Sentinel: Apprise Notification Dispatcher
=====================================================
Multi-channel notification worker using Apprise.
Supports: Slack, Teams, Google Chat, WhatsApp, Discord, Telegram, Email

Usage:
    python apprise_dispatcher.py --org-id <uuid> --title "Alert Title" --message "Alert body"
    
Or as a module:
    from apprise_dispatcher import send_critical_alert
    send_critical_alert(org_id, title, message, severity="critical")
"""

import os
import sys
import argparse
import json
from datetime import datetime
from typing import Optional, List, Dict, Any

# Third-party imports
try:
    import apprise
    from supabase import create_client, Client
    from dotenv import load_dotenv
except ImportError as e:
    print(f"❌ Missing dependency: {e}")
    print("Install with: pip install apprise supabase python-dotenv")
    sys.exit(1)

# Load environment variables
load_dotenv()

SUPABASE_URL = os.getenv("NEXT_PUBLIC_SUPABASE_URL")
SUPABASE_SERVICE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY")

if not SUPABASE_URL or not SUPABASE_SERVICE_KEY:
    print("❌ Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY")
    sys.exit(1)

# Initialize Supabase client with service role (bypasses RLS)
supabase: Client = create_client(SUPABASE_URL, SUPABASE_SERVICE_KEY)


def get_notification_channels(org_id: str, severity: str = "critical") -> List[Dict[str, Any]]:
    """
    Fetch active notification channels for an organization based on severity.
    """
    # Map severity to column name
    severity_column = f"notify_on_{severity}"
    
    response = supabase.table("notification_channels") \
        .select("*") \
        .eq("organization_id", org_id) \
        .eq("is_active", True) \
        .execute()
    
    if not response.data:
        return []
    
    # Filter by severity preference
    return [ch for ch in response.data if ch.get(severity_column, False)]


def build_apprise_url(channel: Dict[str, Any]) -> Optional[str]:
    """
    Convert channel configuration to Apprise-compatible URL.
    """
    platform = channel.get("platform")
    webhook_url = channel.get("webhook_url", "")
    config = channel.get("config_json", {})
    
    if platform == "whatsapp":
        # WhatsApp requires Twilio configuration
        sid = config.get("twilio_sid")
        token = config.get("twilio_token")
        from_phone = config.get("from_phone")
        to_phone = config.get("to_phone")
        if all([sid, token, from_phone, to_phone]):
            return f"twilio://{sid}:{token}@{from_phone}/{to_phone}"
        return None
    
    elif platform == "slack":
        # Slack webhook URLs work directly in Apprise
        # Format: https://hooks.slack.com/services/T.../B.../...
        if "hooks.slack.com" in webhook_url:
            return webhook_url
        return None
    
    elif platform == "msteams":
        # Microsoft Teams webhook URLs work directly
        if "webhook.office.com" in webhook_url:
            return webhook_url
        return None
    
    elif platform == "google_chat":
        # Google Chat webhook URLs work directly
        if "chat.googleapis.com" in webhook_url:
            return webhook_url
        return None
    
    elif platform == "discord":
        # Discord webhook URLs work directly
        if "discord.com/api/webhooks" in webhook_url:
            return webhook_url
        return None
    
    elif platform == "telegram":
        # Telegram requires bot token and chat ID
        bot_token = config.get("bot_token")
        chat_id = config.get("chat_id")
        if bot_token and chat_id:
            return f"tgram://{bot_token}/{chat_id}"
        return None
    
    elif platform == "email":
        # Email configuration
        smtp_host = config.get("smtp_host")
        smtp_user = config.get("smtp_user")
        smtp_pass = config.get("smtp_pass")
        to_email = config.get("to_email")
        if all([smtp_host, smtp_user, smtp_pass, to_email]):
            return f"mailto://{smtp_user}:{smtp_pass}@{smtp_host}?to={to_email}"
        return None
    
    # Fallback: try using the webhook URL directly
    return webhook_url if webhook_url else None


def format_alert_message(title: str, message: str, severity: str, metadata: Optional[Dict] = None) -> tuple:
    """
    Format alert message with emojis and markdown for professional UX.
    """
    severity_icons = {
        "critical": "🔴",
        "high": "🟠", 
        "medium": "🟡",
        "low": "🟢"
    }
    
    icon = severity_icons.get(severity, "⚠️")
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S UTC")
    
    formatted_title = f"{icon} PREVENT-AI ALERT: {title}"
    
    body_parts = [
        f"**Severidad:** {severity.upper()}",
        f"**Timestamp:** {timestamp}",
        "",
        message,
    ]
    
    # Add metadata if provided
    if metadata:
        body_parts.append("")
        body_parts.append("**Detalles Técnicos:**")
        for key, value in metadata.items():
            body_parts.append(f"• {key}: `{value}`")
    
    body_parts.append("")
    body_parts.append("---")
    body_parts.append("🔗 [Ver en Dashboard](https://sentinel.bc-security.com/command)")
    
    formatted_body = "\n".join(body_parts)
    
    return formatted_title, formatted_body


def send_critical_alert(
    org_id: str,
    title: str,
    message: str,
    severity: str = "critical",
    metadata: Optional[Dict] = None
) -> Dict[str, Any]:
    """
    Dispatch alert to all active notification channels for an organization.
    
    Args:
        org_id: Organization UUID
        title: Alert title
        message: Alert body
        severity: One of 'critical', 'high', 'medium', 'low'
        metadata: Optional dictionary with additional context
        
    Returns:
        Dictionary with success status and details
    """
    result = {
        "success": False,
        "channels_notified": 0,
        "errors": []
    }
    
    # 1. Get active channels for this org and severity
    channels = get_notification_channels(org_id, severity)
    
    if not channels:
        result["errors"].append("No active notification channels configured.")
        return result
    
    # 2. Initialize Apprise
    apobj = apprise.Apprise()
    
    # 3. Add destinations
    valid_channels = 0
    for channel in channels:
        url = build_apprise_url(channel)
        if url:
            try:
                apobj.add(url)
                valid_channels += 1
            except Exception as e:
                result["errors"].append(f"Failed to add {channel['platform']}: {str(e)}")
    
    if valid_channels == 0:
        result["errors"].append("No valid notification URLs configured.")
        return result
    
    # 4. Format message
    formatted_title, formatted_body = format_alert_message(title, message, severity, metadata)
    
    # 5. Determine notification type based on severity
    notify_type_map = {
        "critical": apprise.NotifyType.FAILURE,
        "high": apprise.NotifyType.WARNING,
        "medium": apprise.NotifyType.INFO,
        "low": apprise.NotifyType.SUCCESS
    }
    notify_type = notify_type_map.get(severity, apprise.NotifyType.WARNING)
    
    # 6. Send notifications
    try:
        success = apobj.notify(
            body=formatted_body,
            title=formatted_title,
            notify_type=notify_type
        )
        
        if success:
            result["success"] = True
            result["channels_notified"] = valid_channels
            print(f"✅ Alert dispatched to {valid_channels} channels")
        else:
            result["errors"].append("Apprise notify returned False")
            
    except Exception as e:
        result["errors"].append(f"Apprise error: {str(e)}")
    
    # 7. Log to database (audit trail)
    try:
        supabase.table("notification_logs").insert({
            "organization_id": org_id,
            "title": title,
            "severity": severity,
            "channels_count": valid_channels,
            "success": result["success"],
            "metadata": metadata or {}
        }).execute()
    except Exception:
        pass  # Non-critical, don't fail the alert
    
    return result


def main():
    """
    CLI entry point for manual testing.
    """
    parser = argparse.ArgumentParser(description="PREVENT-AI Apprise Notification Dispatcher")
    parser.add_argument("--org-id", required=True, help="Organization UUID")
    parser.add_argument("--title", required=True, help="Alert title")
    parser.add_argument("--message", required=True, help="Alert message")
    parser.add_argument("--severity", default="critical", 
                        choices=["critical", "high", "medium", "low"],
                        help="Alert severity level")
    parser.add_argument("--metadata", type=json.loads, default=None,
                        help="JSON metadata string")
    
    args = parser.parse_args()
    
    print(f"🚀 Dispatching alert to organization {args.org_id}...")
    
    result = send_critical_alert(
        org_id=args.org_id,
        title=args.title,
        message=args.message,
        severity=args.severity,
        metadata=args.metadata
    )
    
    if result["success"]:
        print(f"✅ Success! Notified {result['channels_notified']} channels.")
    else:
        print(f"❌ Failed. Errors: {result['errors']}")
        sys.exit(1)


if __name__ == "__main__":
    main()
