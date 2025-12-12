const express = require('express');
const MenuController = require('../controllers/menuController');
const verifyToken = require('../utils/verifyToken');
const checkRole = require('../utils/checkRole');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Menu
 *   description: Menu management
 */

/**
 * @swagger
 * /api/menu/create:
 *   post:
 *     summary: Create a new menu
 *     tags: [Menu]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Menu'
 *     responses:
 *       201:
 *         description: Menu created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Menu'
 */
router.post('/create', verifyToken, checkRole(["SUPER_ADMIN"]), MenuController.createMenu);

/**
 * @swagger
 * /api/menu/find:
 *   get:
 *     summary: Get all menus
 *     tags: [Menu]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of menus
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Menu'
 */
router.get('/find', verifyToken, checkRole(["SUPER_ADMIN"]), MenuController.getAllMenus);

/**
 * @swagger
 * /api/menu/find/{id}:
 *   get:
 *     summary: Get menu by ID
 *     tags: [Menu]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         description: Menu ID
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Menu details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Menu'
 */
router.get('/find/:id', verifyToken, checkRole(["SUPER_ADMIN"]), MenuController.getMenuById);

/**
 * @swagger
 * /api/menu/update/{id}:
 *   put:
 *     summary: Update menu by ID
 *     tags: [Menu]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         description: Menu ID
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Menu'
 *     responses:
 *       200:
 *         description: Menu updated successfully
 */
router.put('/update/:id', verifyToken, checkRole(["SUPER_ADMIN"]), MenuController.updateMenu);

/**
 * @swagger
 * /api/menu/delete/{id}:
 *   delete:
 *     summary: Delete menu by ID
 *     tags: [Menu]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         description: Menu ID
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Menu deleted successfully
 */
router.delete('/delete/:id', verifyToken, checkRole(["SUPER_ADMIN"]), MenuController.deleteMenu);


module.exports = router;
