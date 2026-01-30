import { ComplianceFramework } from "../types";

export const FRAMEWORKS: ComplianceFramework[] = [
    {
        id: 'pci-dss-4.0',
        name: 'PCI-DSS v4.0',
        description: 'Payment Card Industry Data Security Standard',
        controls: [
            {
                id: 'pci-6.3.1',
                framework_id: 'pci-dss-4.0',
                code: '6.3.1',
                title: 'Security Vulnerabilities Identification',
                description: 'Security vulnerabilities are identified and managed.'
            },
            {
                id: 'pci-6.4.2',
                framework_id: 'pci-dss-4.0',
                code: '6.4.2',
                title: 'WAF Configuration',
                description: 'Public-facing web applications are protected by an automated technical solution that detects and prevents web-based attacks.'
            },
            {
                id: 'pci-2.2.4',
                framework_id: 'pci-dss-4.0',
                code: '2.2.4',
                title: 'Change Default Passwords',
                description: 'Vendor default passwords are changed and unnecessary default accounts are removed or disabled.'
            }
        ]
    },
    {
        id: 'iso-27001-2022',
        name: 'ISO/IEC 27001:2022',
        description: 'Information Security Management System',
        controls: [
            {
                id: 'iso-a.8.8',
                framework_id: 'iso-27001-2022',
                code: 'A.8.8',
                title: 'Management of Technical Vulnerabilities',
                description: 'Information about technical vulnerabilities of information systems being used shall be obtained, evaluated ... and appropriate measures taken.'
            },
            {
                id: 'iso-a.8.28',
                framework_id: 'iso-27001-2022',
                code: 'A.8.28',
                title: 'Secure Coding',
                description: 'Secure coding principles shall be applied to software development.'
            }
        ]
    },
    {
        id: 'nist-csf-2.0',
        name: 'NIST CSF 2.0',
        description: 'National Institute of Standards and Technology - Cybersecurity Framework',
        controls: [
            {
                id: 'nist-pr.ip-12',
                framework_id: 'nist-csf-2.0',
                code: 'PR.IP-12',
                title: 'Vulnerability Management Plan',
                description: 'A vulnerability management plan is developed and implemented.'
            },
            {
                id: 'nist-de.cm-8',
                framework_id: 'nist-csf-2.0',
                code: 'DE.CM-8',
                title: 'Vulnerability Scans',
                description: 'Vulnerability scans are performed.'
            }
        ]
    }
];
