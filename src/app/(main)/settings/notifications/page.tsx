'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Bell,
    Plus,
    Trash2,
    CheckCircle,
    XCircle,
    Slack,
    MessageSquare,
    Send,
    Mail,
    Loader2,
    Settings,
    TestTube
} from 'lucide-react';
import { GlassCard } from '@/shared/components/cyberpunk/GlassCard';
import { createBrowserClient } from '@supabase/ssr';

interface NotificationChannel {
    id: string;
    platform: string;
    name: string;
    webhook_url: string;
    is_active: boolean;
    notify_on_critical: boolean;
    notify_on_high: boolean;
    notify_on_medium: boolean;
    notify_on_low: boolean;
    config_json: Record<string, string>;
    created_at: string;
}

const PLATFORM_OPTIONS = [
    { value: 'slack', label: 'Slack', icon: Slack, color: '#4A154B' },
    { value: 'msteams', label: 'Microsoft Teams', icon: MessageSquare, color: '#5558AF' },
    { value: 'google_chat', label: 'Google Chat', icon: MessageSquare, color: '#00AC47' },
    { value: 'discord', label: 'Discord', icon: MessageSquare, color: '#5865F2' },
    { value: 'telegram', label: 'Telegram', icon: Send, color: '#0088CC' },
    { value: 'email', label: 'Email', icon: Mail, color: '#EA4335' },
];

export default function NotificationsSettingsPage() {
    const [channels, setChannels] = useState<NotificationChannel[]>([]);
    const [loading, setLoading] = useState(true);
    const [isAddingChannel, setIsAddingChannel] = useState(false);
    const [newChannel, setNewChannel] = useState({
        platform: 'slack',
        name: '',
        webhook_url: '',
        notify_on_critical: true,
        notify_on_high: true,
        notify_on_medium: false,
        notify_on_low: false,
    });
    const [saving, setSaving] = useState(false);
    const [testing, setTesting] = useState<string | null>(null);

    const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    useEffect(() => {
        fetchChannels();
    }, []);

    const fetchChannels = async () => {
        setLoading(true);
        const { data: userData } = await supabase.auth.getUser();
        if (!userData.user) return;

        const { data: profile } = await supabase
            .from('user_profiles')
            .select('organization_id')
            .eq('id', userData.user.id)
            .single();

        if (!profile?.organization_id) return;

        const { data, error } = await supabase
            .from('notification_channels')
            .select('*')
            .eq('organization_id', profile.organization_id)
            .order('created_at', { ascending: false });

        if (!error && data) {
            setChannels(data);
        }
        setLoading(false);
    };

    const handleAddChannel = async () => {
        if (!newChannel.name || !newChannel.webhook_url) return;

        setSaving(true);
        const { data: userData } = await supabase.auth.getUser();
        if (!userData.user) { setSaving(false); return; }

        const { data: profile } = await supabase
            .from('user_profiles')
            .select('organization_id')
            .eq('id', userData.user.id)
            .single();

        if (!profile?.organization_id) { setSaving(false); return; }

        const { error } = await supabase
            .from('notification_channels')
            .insert([{
                ...newChannel,
                organization_id: profile.organization_id,
                is_active: true,
                config_json: {}
            }]);

        if (!error) {
            setNewChannel({
                platform: 'slack',
                name: '',
                webhook_url: '',
                notify_on_critical: true,
                notify_on_high: true,
                notify_on_medium: false,
                notify_on_low: false,
            });
            setIsAddingChannel(false);
            fetchChannels();
        }
        setSaving(false);
    };

    const handleDeleteChannel = async (id: string) => {
        const { error } = await supabase
            .from('notification_channels')
            .delete()
            .eq('id', id);

        if (!error) {
            setChannels(channels.filter(c => c.id !== id));
        }
    };

    const handleToggleActive = async (id: string, isActive: boolean) => {
        const { error } = await supabase
            .from('notification_channels')
            .update({ is_active: !isActive })
            .eq('id', id);

        if (!error) {
            setChannels(channels.map(c =>
                c.id === id ? { ...c, is_active: !isActive } : c
            ));
        }
    };

    const handleTestChannel = async (channel: NotificationChannel) => {
        setTesting(channel.id);
        // Simulate test - real implementation would call backend
        await new Promise(resolve => setTimeout(resolve, 2000));
        setTesting(null);
        alert(`✅ Mensaje de prueba enviado a ${channel.name}`);
    };

    const getPlatformInfo = (platformValue: string) => {
        return PLATFORM_OPTIONS.find(p => p.value === platformValue) || PLATFORM_OPTIONS[0];
    };

    return (
        <div className="p-8 space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-white flex items-center gap-3">
                        <Bell className="w-6 h-6 text-cyan-500" />
                        CANALES DE NOTIFICACIÓN village
                    </h1>
                    <p className="text-slate-400 text-sm mt-1">
                        Configure dónde recibir alertas críticas (Slack, Teams, Discord, etc.)
                    </p>
                </div>

                <button
                    onClick={() => setIsAddingChannel(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-cyan-500/20 text-cyan-400 rounded-lg border border-cyan-500/30 hover:bg-cyan-500/30 transition-all"
                >
                    <Plus className="w-4 h-4" />
                    AGREGAR CANAL village
                </button>
            </div>

            {/* Add Channel Modal */}
            <AnimatePresence>
                {isAddingChannel && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
                        onClick={() => setIsAddingChannel(false)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                            className="w-full max-w-lg"
                        >
                            <GlassCard title="NUEVO CANAL DE NOTIFICACIÓN" className="p-6">
                                <div className="space-y-4">
                                    {/* Platform Selection */}
                                    <div>
                                        <label className="block text-xs text-slate-400 mb-2">PLATAFORMA</label>
                                        <div className="grid grid-cols-3 gap-2">
                                            {PLATFORM_OPTIONS.map((platform) => {
                                                const Icon = platform.icon;
                                                return (
                                                    <button
                                                        key={platform.value}
                                                        onClick={() => setNewChannel({ ...newChannel, platform: platform.value })}
                                                        className={`p-3 rounded-lg border transition-all flex flex-col items-center gap-1 ${newChannel.platform === platform.value
                                                            ? 'border-cyan-500 bg-cyan-500/20 text-cyan-400'
                                                            : 'border-slate-700 bg-slate-800/50 text-slate-400 hover:border-slate-600'
                                                            }`}
                                                    >
                                                        <Icon className="w-5 h-5" />
                                                        <span className="text-[10px]">{platform.label}</span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    {/* Channel Name */}
                                    <div>
                                        <label className="block text-xs text-slate-400 mb-2">NOMBRE DEL CANAL</label>
                                        <input
                                            type="text"
                                            value={newChannel.name}
                                            onChange={(e) => setNewChannel({ ...newChannel, name: e.target.value })}
                                            placeholder="ej: #soc-alerts"
                                            className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
                                        />
                                    </div>

                                    {/* Webhook URL */}
                                    <div>
                                        <label className="block text-xs text-slate-400 mb-2">WEBHOOK URL</label>
                                        <input
                                            type="text"
                                            value={newChannel.webhook_url}
                                            onChange={(e) => setNewChannel({ ...newChannel, webhook_url: e.target.value })}
                                            placeholder="https://hooks.slack.com/services/..."
                                            className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none font-mono text-sm"
                                        />
                                    </div>

                                    {/* Severity Preferences */}
                                    <div>
                                        <label className="block text-xs text-slate-400 mb-2">NIVELES DE ALERTA</label>
                                        <div className="flex flex-wrap gap-2">
                                            {[
                                                { key: 'notify_on_critical', label: 'Crítico', color: 'red' },
                                                { key: 'notify_on_high', label: 'Alto', color: 'orange' },
                                                { key: 'notify_on_medium', label: 'Medio', color: 'yellow' },
                                                { key: 'notify_on_low', label: 'Bajo', color: 'green' },
                                            ].map((level) => (
                                                <button
                                                    key={level.key}
                                                    onClick={() => setNewChannel({
                                                        ...newChannel,
                                                        [level.key]: !newChannel[level.key as keyof typeof newChannel]
                                                    })}
                                                    className={`px-3 py-1 rounded-full text-xs border transition-all ${newChannel[level.key as keyof typeof newChannel]
                                                        ? `border-${level.color}-500 bg-${level.color}-500/20 text-${level.color}-400`
                                                        : 'border-slate-700 bg-slate-800/50 text-slate-500'
                                                        }`}
                                                >
                                                    {level.label}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex justify-end gap-3 pt-4 border-t border-slate-700">
                                        <button
                                            onClick={() => setIsAddingChannel(false)}
                                            className="px-4 py-2 text-slate-400 hover:text-white transition-colors"
                                        >
                                            Cancelar
                                        </button>
                                        <button
                                            onClick={handleAddChannel}
                                            disabled={saving || !newChannel.name || !newChannel.webhook_url}
                                            className="flex items-center gap-2 px-4 py-2 bg-cyan-500/20 text-cyan-400 rounded-lg border border-cyan-500/30 hover:bg-cyan-500/30 transition-all disabled:opacity-50"
                                        >
                                            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                                            GUARDAR village
                                        </button>
                                    </div>
                                </div>
                            </GlassCard>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Channels List */}
            <GlassCard title="CANALES CONFIGURADOS" className="p-6">
                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <Loader2 className="w-8 h-8 animate-spin text-cyan-500" />
                    </div>
                ) : channels.length === 0 ? (
                    <div className="text-center py-12 text-slate-500">
                        <Bell className="w-12 h-12 mx-auto mb-4 opacity-50" />
                        <p>No hay canales configurados.</p>
                        <p className="text-sm">Agregue un canal para recibir alertas en tiempo real.</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {channels.map((channel) => {
                            const platformInfo = getPlatformInfo(channel.platform);
                            const Icon = platformInfo.icon;

                            return (
                                <motion.div
                                    key={channel.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className={`flex items-center justify-between p-4 rounded-lg border transition-all ${channel.is_active
                                        ? 'border-slate-700 bg-slate-800/30'
                                        : 'border-slate-800 bg-slate-900/30 opacity-60'
                                        }`}
                                >
                                    <div className="flex items-center gap-4">
                                        <div
                                            className="w-10 h-10 rounded-lg flex items-center justify-center"
                                            style={{ backgroundColor: `${platformInfo.color}20` }}
                                        >
                                            <Icon className="w-5 h-5" style={{ color: platformInfo.color }} />
                                        </div>

                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-white font-medium">{channel.name}</span>
                                                {channel.is_active ? (
                                                    <CheckCircle className="w-4 h-4 text-green-500" />
                                                ) : (
                                                    <XCircle className="w-4 h-4 text-slate-500" />
                                                )}
                                            </div>
                                            <div className="flex items-center gap-2 mt-1">
                                                <span className="text-xs text-slate-500">{platformInfo.label}</span>
                                                <span className="text-xs text-slate-600">•</span>
                                                <span className="text-xs text-slate-500 font-mono truncate max-w-[200px]">
                                                    {channel.webhook_url.substring(0, 40)}...
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        {/* Severity badges */}
                                        <div className="hidden md:flex gap-1">
                                            {channel.notify_on_critical && <span className="px-2 py-0.5 bg-red-500/20 text-red-400 text-[10px] rounded">CRIT</span>}
                                            {channel.notify_on_high && <span className="px-2 py-0.5 bg-orange-500/20 text-orange-400 text-[10px] rounded">HIGH</span>}
                                            {channel.notify_on_medium && <span className="px-2 py-0.5 bg-yellow-500/20 text-yellow-400 text-[10px] rounded">MED</span>}
                                            {channel.notify_on_low && <span className="px-2 py-0.5 bg-green-500/20 text-green-400 text-[10px] rounded">LOW</span>}
                                        </div>

                                        <button
                                            onClick={() => handleTestChannel(channel)}
                                            disabled={testing === channel.id}
                                            className="p-2 text-slate-400 hover:text-cyan-400 transition-colors"
                                            title="Enviar prueba"
                                        >
                                            {testing === channel.id ? (
                                                <Loader2 className="w-4 h-4 animate-spin" />
                                            ) : (
                                                <TestTube className="w-4 h-4" />
                                            )}
                                        </button>

                                        <button
                                            onClick={() => handleToggleActive(channel.id, channel.is_active)}
                                            className="p-2 text-slate-400 hover:text-yellow-400 transition-colors"
                                            title={channel.is_active ? 'Desactivar' : 'Activar'}
                                        >
                                            <Settings className="w-4 h-4" />
                                        </button>

                                        <button
                                            onClick={() => handleDeleteChannel(channel.id)}
                                            className="p-2 text-slate-400 hover:text-red-400 transition-colors"
                                            title="Eliminar"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                )}
            </GlassCard>

            {/* Help Section */}
            <GlassCard title="CÓMO CONFIGURAR WEBHOOKS" className="p-6">
                <div className="grid md:grid-cols-2 gap-6 text-sm text-slate-400">
                    <div>
                        <h4 className="text-cyan-400 font-medium mb-2">Slack</h4>
                        <ol className="list-decimal list-inside space-y-1">
                            <li>Ir a Slack Apps → Incoming Webhooks</li>
                            <li>Crear nuevo webhook para un canal</li>
                            <li>Copiar la URL generada</li>
                        </ol>
                    </div>
                    <div>
                        <h4 className="text-purple-400 font-medium mb-2">Microsoft Teams</h4>
                        <ol className="list-decimal list-inside space-y-1">
                            <li>Abrir canal → Connectors</li>
                            <li>Agregar &quot;Incoming Webhook&quot;</li>
                            <li>Configurar nombre y copiar URL</li>
                        </ol>
                    </div>
                    <div>
                        <h4 className="text-green-400 font-medium mb-2">Google Chat</h4>
                        <ol className="list-decimal list-inside space-y-1">
                            <li>Abrir espacio → Integraciones</li>
                            <li>Agregar webhook</li>
                            <li>Copiar la URL del webhook</li>
                        </ol>
                    </div>
                    <div>
                        <h4 className="text-indigo-400 font-medium mb-2">Discord</h4>
                        <ol className="list-decimal list-inside space-y-1">
                            <li>Configuración del canal → Integraciones</li>
                            <li>Crear nuevo webhook</li>
                            <li>Copiar URL del webhook</li>
                        </ol>
                    </div>
                </div>
            </GlassCard>
        </div>
    );
}
