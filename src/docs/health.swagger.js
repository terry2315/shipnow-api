/**
 * @swagger
 * tags:
 *   - name: Health
 *     description: Estado y disponibilidad de la API
 */

/**
 * @swagger
 * /api/health:
 *   get:
 *     summary: Consultar estado de la API
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: API funcionando correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 environment:
 *                   type: string
 *                   example: production
 *                 uptime:
 *                   type: number
 *                   example: 125.45
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 */