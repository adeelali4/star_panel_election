const express = require('express');
const verifyToken = require('../utils/verifyToken');
const WardController = require('../controllers/wardController');
const checkRole = require('../utils/checkRole');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Ward
 *   description: Ward management
 */

/**
 * @swagger
 * /api/ward/create:
 *   post:
 *     summary: Create a new ward
 *     tags: [Ward]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - wardName
 *               - code
 *             properties:
 *               wardName:
 *                 type: string
 *               code:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       201:
 *         description: Ward created successfully
 */
router.post('/create', verifyToken, checkRole(['SUPER_ADMIN', 'ADMIN']), WardController.createWard);

/**
 * @swagger
 * /api/ward/find:
 *   get:
 *     summary: Get all wards
 *     tags: [Ward]
 *     responses:
 *       200:
 *         description: List of wards
 */
router.get('/find', verifyToken, WardController.getAllWards);

/**
 * @swagger
 * /api/ward/find/{id}:
 *   get:
 *     summary: Get ward by ID
 *     tags: [Ward]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Ward details
 *       404:
 *         description: Ward not found
 */
router.get('/find/:id', verifyToken, WardController.getWardById);

/**
 * @swagger
 * /api/ward/update/{id}:
 *   put:
 *     summary: Update ward
 *     tags: [Ward]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               wardName:
 *                 type: string
 *               code:
 *                 type: string
 *               description:
 *                 type: string
 *               status:
 *                 type: string
 *                 enum: [active, inactive]
 *     responses:
 *       200:
 *         description: Ward updated successfully
 *       404:
 *         description: Ward not found
 */
router.put('/update/:id', verifyToken, checkRole(['SUPER_ADMIN', 'ADMIN']), WardController.updateWard);

/**
 * @swagger
 * /api/ward/delete/{id}:
 *   delete:
 *     summary: Delete ward
 *     tags: [Ward]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Ward deleted successfully
 *       404:
 *         description: Ward not found
 */
router.delete('/delete/:id', verifyToken, checkRole(['SUPER_ADMIN', 'ADMIN']), WardController.deleteWard);

module.exports = router;
