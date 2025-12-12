const express = require('express');
const verifyToken = require('../utils/verifyToken');
const RoleController = require('../controllers/roleController');
const checkRole = require('../utils/checkRole');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Role
 *   description: Role management
 */

/**
 * @swagger
 * /api/role/create:
 *   post:
 *     summary: Create a new role
 *     tags: [Role]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Role'
 *     responses:
 *       201:
 *         description: Role created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Role'
 */
router.post('/create', verifyToken, checkRole(['SUPER_ADMIN']), RoleController.createRole);

/**
 * @swagger
 * /api/role/find:
 *   get:
 *     summary: Get all roles
 *     tags: [Role]
 *     responses:
 *       200:
 *         description: List of roles
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Role'
 */
router.get('/find', verifyToken, RoleController.getAllRoles);

/**
 * @swagger
 * /api/role/find/{id}:
 *   get:
 *     summary: Get role by ID
 *     tags: [Role]
 *     parameters:
 *       - in: path
 *         name: id
 *         description: Role ID
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Role details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Role'
 */
router.get('/find/:id', verifyToken, RoleController.getRoleById);

/**
 * @swagger
 * /api/role/find-by-name/{name}:
 *   get:
 *     summary: Get role by name
 *     tags: [Role]
 *     parameters:
 *       - in: path
 *         name: name
 *         description: Role name
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Role details by name
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Role'
 */
router.get('/find-by-name/:name', verifyToken, RoleController.getRoleByName);

/**
 * @swagger
 * /api/role/update/{id}:
 *   put:
 *     summary: Update role by ID
 *     tags: [Role]
 *     parameters:
 *       - in: path
 *         name: id
 *         description: Role ID
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Role'
 *     responses:
 *       200:
 *         description: Role updated successfully
 */
router.put('/update/:id', verifyToken, checkRole(['SUPER_ADMIN']), RoleController.updateRole);

/**
 * @swagger
 * /api/role/delete/{id}:
 *   delete:
 *     summary: Delete role by ID
 *     tags: [Role]
 *     parameters:
 *       - in: path
 *         name: id
 *         description: Role ID
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Role deleted successfully
 */
router.delete('/delete/:id', verifyToken, RoleController.deleteRole);

/**
 * @swagger
 * /api/role/assign-menu:
 *   post:
 *     summary: Assign menus to a role
 *     tags: [Role]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AssignMenuRequest'
 *     responses:
 *       201:
 *         description: Menus assigned to role successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Role'
 */
router.post('/assign-menu', verifyToken, checkRole(['SUPER_ADMIN']), RoleController.assignMenu);

/**
 * @swagger
 * /api/role/menu/{roleId}:
 *   get:
 *     summary: Get menus assigned to a role
 *     tags: [Role]
 *     parameters:
 *       - in: path
 *         name: roleId
 *         description: Role ID
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Role with assigned menus
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: integer
 *                 name:
 *                   type: string
 *                 description:
 *                   type: string
 *                 menus:
 *                   type: array
 *                   items:
 *                     type: object
 *                     # Define menu schema here or reference if you have it
 */
router.get('/menu/:roleId', verifyToken, RoleController.getMenuByRole);

/**
 * @swagger
 * /api/role/update-status/{id}:
 *   put:
 *     summary: Update role status (active/inactive)
 *     tags: [Role]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Role status updated
 */
router.put('/update-status/:id', verifyToken, checkRole(['SUPER_ADMIN']), RoleController.updateStatus);


module.exports = router;
