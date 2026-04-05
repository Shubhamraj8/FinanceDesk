/**
 * OpenAPI 3.0 document for Swagger UI.
 * Bearer JWT: Authorization: Bearer <token>
 */
function buildOpenApiSpec() {
  return {
    openapi: '3.0.3',
    info: {
      title: 'Finance Dashboard API',
      version: '1.0.0',
      description:
        'REST API for user/role management, financial records, and dashboard aggregations. Amounts are returned as decimal strings.',
    },
    servers: [{ url: '/' }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        Error: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string' },
            errors: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  path: { type: 'string' },
                  message: { type: 'string' },
                },
              },
            },
          },
        },
        LoginRequest: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', format: 'email' },
            password: { type: 'string' },
          },
        },
        FinancialRecord: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            amount: { type: 'string', description: 'Decimal as string' },
            type: { type: 'string', enum: ['INCOME', 'EXPENSE'] },
            category: { type: 'string' },
            date: { type: 'string', format: 'date-time' },
            note: { type: 'string', nullable: true },
            createdByUserId: { type: 'string' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
            deletedAt: { type: 'string', format: 'date-time', nullable: true },
          },
        },
      },
    },
    paths: {
      '/api/auth/login': {
        post: {
          tags: ['Auth'],
          summary: 'Login',
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/LoginRequest' } } },
          },
          responses: {
            '200': { description: 'OK' },
            '401': { description: 'Unauthorized', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          },
        },
      },
      '/api/auth/register': {
        post: {
          tags: ['Auth'],
          summary: 'Register (depends on AUTH_REGISTER_MODE)',
          responses: {
            '201': { description: 'Created' },
            '403': { description: 'Forbidden' },
            '404': { description: 'Disabled' },
          },
        },
      },
      '/api/users': {
        get: {
          tags: ['Users'],
          security: [{ bearerAuth: [] }],
          summary: 'List users (ADMIN)',
          responses: { '200': { description: 'OK' } },
        },
        post: {
          tags: ['Users'],
          security: [{ bearerAuth: [] }],
          summary: 'Create user (ADMIN)',
          responses: { '201': { description: 'Created' } },
        },
      },
      '/api/users/{id}': {
        get: {
          tags: ['Users'],
          security: [{ bearerAuth: [] }],
          summary: 'Get user (ADMIN)',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
          responses: { '200': { description: 'OK' }, '404': { description: 'Not found' } },
        },
        patch: {
          tags: ['Users'],
          security: [{ bearerAuth: [] }],
          summary: 'Update user (ADMIN)',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
          responses: { '200': { description: 'OK' } },
        },
        delete: {
          tags: ['Users'],
          security: [{ bearerAuth: [] }],
          summary: 'Delete user (ADMIN)',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
          responses: { '204': { description: 'No content' } },
        },
      },
      '/api/users/{id}/status': {
        patch: {
          tags: ['Users'],
          security: [{ bearerAuth: [] }],
          summary: 'Update user status (ADMIN)',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
          responses: { '200': { description: 'OK' } },
        },
      },
      '/api/users/{id}/role': {
        patch: {
          tags: ['Users'],
          security: [{ bearerAuth: [] }],
          summary: 'Update user role (ADMIN)',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
          responses: { '200': { description: 'OK' } },
        },
      },
      '/api/records': {
        get: {
          tags: ['Records'],
          security: [{ bearerAuth: [] }],
          summary: 'List records (ADMIN, ANALYST)',
          parameters: [
            { name: 'page', in: 'query', schema: { type: 'integer' } },
            { name: 'limit', in: 'query', schema: { type: 'integer' } },
            { name: 'search', in: 'query', schema: { type: 'string' }, description: 'Search note/category' },
            { name: 'q', in: 'query', schema: { type: 'string' }, description: 'Alias of search' },
          ],
          responses: { '200': { description: 'OK' } },
        },
        post: {
          tags: ['Records'],
          security: [{ bearerAuth: [] }],
          summary: 'Create record (ADMIN)',
          responses: { '201': { description: 'Created' } },
        },
      },
      '/api/records/export': {
        get: {
          tags: ['Records'],
          security: [{ bearerAuth: [] }],
          summary: 'Export CSV (ADMIN, ANALYST)',
          responses: { '200': { description: 'CSV file' } },
        },
      },
      '/api/records/{id}': {
        get: {
          tags: ['Records'],
          security: [{ bearerAuth: [] }],
          summary: 'Get record (ADMIN, ANALYST)',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
          responses: { '200': { description: 'OK' } },
        },
        patch: {
          tags: ['Records'],
          security: [{ bearerAuth: [] }],
          summary: 'Update record (ADMIN)',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
          responses: { '200': { description: 'OK' } },
        },
        delete: {
          tags: ['Records'],
          security: [{ bearerAuth: [] }],
          summary: 'Soft delete record (ADMIN)',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
          responses: { '200': { description: 'OK' } },
        },
      },
      '/api/dashboard/summary': {
        get: {
          tags: ['Dashboard'],
          security: [{ bearerAuth: [] }],
          summary: 'Full dashboard summary (VIEWER+)',
          description:
            'Returns totalIncome, totalExpenses, netBalance, categoryWiseTotals, recentTransactions, monthlyTrends, weeklyTrends. Dedicated /category-breakdown, /trends/*, /recent endpoints remain for partial fetches.',
          parameters: [
            { name: 'startDate', in: 'query', schema: { type: 'string', format: 'date-time' } },
            { name: 'endDate', in: 'query', schema: { type: 'string', format: 'date-time' } },
            { name: 'recentLimit', in: 'query', schema: { type: 'integer', default: 10 } },
          ],
          responses: { '200': { description: 'OK' } },
        },
      },
      '/api/dashboard/category-breakdown': {
        get: {
          tags: ['Dashboard'],
          security: [{ bearerAuth: [] }],
          summary: 'Category breakdown (VIEWER+)',
          responses: { '200': { description: 'OK' } },
        },
      },
      '/api/dashboard/trends/monthly': {
        get: {
          tags: ['Dashboard'],
          security: [{ bearerAuth: [] }],
          summary: 'Monthly trends (VIEWER+)',
          responses: { '200': { description: 'OK' } },
        },
      },
      '/api/dashboard/trends/weekly': {
        get: {
          tags: ['Dashboard'],
          security: [{ bearerAuth: [] }],
          summary: 'Weekly trends (VIEWER+)',
          responses: { '200': { description: 'OK' } },
        },
      },
      '/api/dashboard/recent': {
        get: {
          tags: ['Dashboard'],
          security: [{ bearerAuth: [] }],
          summary: 'Recent transactions (VIEWER+)',
          parameters: [{ name: 'limit', in: 'query', schema: { type: 'integer' } }],
          responses: { '200': { description: 'OK' } },
        },
      },
    },
  };
}

module.exports = { buildOpenApiSpec };
