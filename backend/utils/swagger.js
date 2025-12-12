const swaggerJsDoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Election Management System',
            version: '1.0.0',
            description: 'API documentation for Election Management System',
        },
        servers: [
            // {
            //     url: 'https://oms.mtstechsol.com/',
            // },
            {
                url: 'http://localhost:3000', // Replace with your API URL
            },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                },
            },
            schemas: {
                Organization: {
                    type: 'object',
                    properties: {
                        id: { type: 'integer', example: 1 },
                        name: { type: 'string', example: 'Acme Corp' },
                        description: { type: 'string', example: 'A description of the organization' },
                        email: { type: 'string', example: 'john@gmail.com' },
                        contact: { type: 'string', example: '0123-4567890' },
                        ntn: { type: 'string', example: '1234567-8' },
                        status: { type: 'string', example: 'active' },
                        logoUrl: { type: 'string', example: '/uploads/organization-logos/logo.png', description: 'URL of the organization logo' },
                    },
                },
                Role: {
                    type: 'object',
                    properties: {
                        id: {
                            type: 'integer',
                            example: 1,
                        },
                        name: {
                            type: 'string',
                            example: 'ADMIN',
                        },
                        description: {
                            type: 'string',
                            example: 'Administrator role with full permissions',
                        },
                    },
                },
                AssignMenuRequest: {
                    type: 'object',
                    properties: {
                        roleId: {
                            type: 'integer',
                            example: 1,
                        },
                        menuIds: {
                            type: 'array',
                            items: {
                                type: 'integer',
                                example: 10,
                            },
                        },
                    },
                },
                Menu: {
                    type: 'object',
                    properties: {
                        id: {
                            type: 'integer',
                            example: 1,
                        },
                        name: {
                            type: 'string',
                            example: 'Dashboard',
                        },
                        path: {
                            type: 'string',
                            example: '/dashboard',
                        },
                        icon: {
                            type: 'string',
                            example: 'dashboard_icon',
                        },
                    },
                },
                User: {
                    type: 'object',
                    properties: {
                        id: { type: 'integer', example: 1 },
                        firstName: { type: 'string', example: 'John' },
                        lastName: { type: 'string', example: 'Doe' },
                        email: { type: 'string', example: 'john.doe@example.com' },
                        password: { type: 'string', example: 'hashed_password' },
                        address: { type: 'string', example: '123 Main St' },
                        phone: { type: 'string', example: '+1234567890' },
                        roleId: { type: 'integer', example: 2 },
                        organizationId: { type: 'integer', example: 5 },
                        wardIds: { type: 'array', items: { type: 'integer' }, example: [1, 2, 3] },
                        status: {
                            type: 'string',
                            enum: ['active', 'inactive', 'deleted', 'suspended'],
                            example: 'active',
                        },
                    },
                },
                Ward: {
                    type: 'object',
                    properties: {
                        id: { type: 'integer', example: 1 },
                        wardName: { type: 'string', example: 'Ward A' },
                        code: { type: 'string', example: 'WA-001' },
                        description: { type: 'string', example: 'Main ward covering area A' },
                        status: {
                            type: 'string',
                            enum: ['active', 'inactive', 'deleted'],
                            example: 'active',
                        },
                    },
                },
                Voter: {
                    type: 'object',
                    properties: {
                        id: { type: 'integer', example: 1 },
                        name: { type: 'string', example: 'John Doe' },
                        gender: {
                            type: 'string',
                            enum: ['Male', 'Female', 'Other'],
                            example: 'Male',
                        },
                        area: { type: 'string', example: 'North Area' },
                        address: { type: 'string', example: '123 Main Street' },
                        omNumber: { type: 'string', example: 'OM-12345' },
                        wardId: { type: 'integer', example: 1 },
                        cnic: { type: 'string', example: '12345-6789012-3' },
                        serialNumber: { type: 'string', example: 'SN-001' },
                        isPotentialVoter: { type: 'boolean', example: true },
                        status: {
                            type: 'string',
                            enum: ['active', 'inactive', 'deleted'],
                            example: 'active',
                        },
                    },
                },
                VoterCast: {
                    type: 'object',
                    properties: {
                        id: { type: 'integer', example: 1 },
                        voterId: { type: 'integer', example: 1 },
                        castedAt: { type: 'string', format: 'date-time', example: '2025-12-09T10:30:00Z' },
                        castedBy: { type: 'integer', example: 5 },
                        remarks: { type: 'string', example: 'Cast at polling station A' },
                    },
                },
                Media: {
                    type: 'object',
                    properties: {
                        id: { type: 'integer', example: 1 },
                        entityType: { type: 'string', example: 'User' },
                        referenceID: { type: 'integer', example: 1 },
                        mediaType: { type: 'string', example: 'image' },
                        mediaUrl: { type: 'string', example: '/uploads/media/image.png' },
                        description: { type: 'string', example: 'Profile picture' },
                    },
                },
            },
        },
        security: [{ bearerAuth: [] }],
    },
    apis: ['./routes/*.js', './models/*.js'], // Paths to your route and model files
};

const specs = swaggerJsDoc(options);

module.exports = {
    swaggerUi,
    specs,
};