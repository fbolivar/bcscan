export interface FirewallMetadata {
    id: string;
    name: string;
    description: string;
    color: string;
    fields: {
        name: string;
        label: string;
        type: 'text' | 'password' | 'number' | 'select';
        placeholder?: string;
        options?: { label: string; value: string }[];
    }[];
}

export const FIREWALL_REGISTRY: FirewallMetadata[] = [
    {
        id: 'fortinet',
        name: 'Fortinet FortiGate',
        description: 'Next-Generation Firewall (NGFW) for advanced threat protection.',
        color: 'rose',
        fields: [
            {
                name: 'connectionMode',
                label: 'Connection Mode',
                type: 'select',
                options: [
                    { label: 'Cloud API (Public)', value: 'cloud' },
                    { label: 'Sentinel Connector (Local)', value: 'connector' }
                ]
            },
            { name: 'host', label: 'Management IP / Host', type: 'text', placeholder: '192.168.1.1' },
            { name: 'apiKey', label: 'API Key (REST API)', type: 'password' },
            { name: 'connectorToken', label: 'Connector Token', type: 'password', placeholder: 'sc_token_...' },
            { name: 'vdom', label: 'VDOM (Optional)', type: 'text', placeholder: 'root' }
        ]
    },
    {
        id: 'checkpoint',
        name: 'Check Point',
        description: 'Comprehensive security architecture for cloud and network.',
        color: 'blue',
        fields: [
            {
                name: 'connectionMode',
                label: 'Connection Mode',
                type: 'select',
                options: [
                    { label: 'Cloud API (Public)', value: 'cloud' },
                    { label: 'Sentinel Connector (Local)', value: 'connector' }
                ]
            },
            { name: 'host', label: 'SmartConsole Host', type: 'text', placeholder: 'https://smartcenter.local' },
            { name: 'user', label: 'API User', type: 'text' },
            { name: 'password', label: 'API Password', type: 'password' },
            { name: 'connectorToken', label: 'Connector Token', type: 'password' }
        ]
    },
    {
        id: 'paloalto',
        name: 'Palo Alto Panorama',
        description: 'Centralized network security management for Palo Alto Networks.',
        color: 'orange',
        fields: [
            {
                name: 'connectionMode',
                label: 'Connection Mode',
                type: 'select',
                options: [
                    { label: 'Cloud API (Public)', value: 'cloud' },
                    { label: 'Sentinel Connector (Local)', value: 'connector' }
                ]
            },
            { name: 'host', label: 'Panorama Host', type: 'text' },
            { name: 'apiKey', label: 'API Key', type: 'password' },
            { name: 'connectorToken', label: 'Connector Token', type: 'password' }
        ]
    },
    {
        id: 'pfsense',
        name: 'pfSense',
        description: 'Open-source stateful firewall and routing platform.',
        color: 'red',
        fields: [
            {
                name: 'connectionMode',
                label: 'Connection Mode',
                type: 'select',
                options: [
                    { label: 'Cloud API (Public)', value: 'cloud' },
                    { label: 'Sentinel Connector (Local)', value: 'connector' }
                ]
            },
            { name: 'host', label: 'Web Configurator URL', type: 'text' },
            { name: 'apiKey', label: 'API Key (REST API Plugin)', type: 'password' },
            { name: 'connectorToken', label: 'Connector Token', type: 'password' }
        ]
    },
    {
        id: 'sophos',
        name: 'Sophos XG',
        description: 'Synchronized security with XStream protection.',
        color: 'emerald',
        fields: [
            {
                name: 'connectionMode',
                label: 'Connection Mode',
                type: 'select',
                options: [
                    { label: 'Cloud API (Public)', value: 'cloud' },
                    { label: 'Sentinel Connector (Local)', value: 'connector' }
                ]
            },
            { name: 'host', label: 'Sophos Central API Host', type: 'text' },
            { name: 'clientId', label: 'Client ID', type: 'text' },
            { name: 'clientSecret', label: 'Client Secret', type: 'password' },
            { name: 'connectorToken', label: 'Connector Token', type: 'password' }
        ]
    },
    {
        id: 'sonicwall',
        name: 'SonicWall NSa',
        description: 'High-performance automated breach prevention.',
        color: 'yellow',
        fields: [
            {
                name: 'connectionMode',
                label: 'Connection Mode',
                type: 'select',
                options: [
                    { label: 'Cloud API (Public)', value: 'cloud' },
                    { label: 'Sentinel Connector (Local)', value: 'connector' }
                ]
            },
            { name: 'host', label: 'Management IP', type: 'text' },
            { name: 'user', label: 'Admin User', type: 'text' },
            { name: 'password', label: 'Admin Password', type: 'password' },
            { name: 'connectorToken', label: 'Connector Token', type: 'password' }
        ]
    }
];
