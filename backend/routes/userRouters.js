const express = require('express');
const UserController = require('../controllers/userController');
const verifyToken = require('../utils/verifyToken');
const checkRole = require('../utils/checkRole');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: User
 *   description: User management
 */

/**
 * @swagger
 * /api/user/find:
 *   get:
 *     summary: Get all users
 *     tags: [User]
 *     responses:
 *       200:
 *         description: List of users
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/User'
 */
router.get('/find', verifyToken, UserController.getAllUsers);

/**
 * @swagger
 * /api/user/find-by-org:
 *   get:
 *     summary: Get users by organization
 *     tags: [User]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of users in the organization
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/User'
 */
router.get('/find-by-org', verifyToken, UserController.getAllUsersByOrg);

/**
 * @swagger
 * /api/user/find-by-role/{id}:
 *   get:
 *     summary: Get users by role ID
 *     tags: [User]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Users with the given role ID
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/User'
 */
router.get('/find-by-role/:id', verifyToken, UserController.getUserByRole);

/**
 * @swagger
 * /api/user/find-by-role-name/{name}:
 *   get:
 *     summary: Get users by role name
 *     tags: [User]
 *     parameters:
 *       - in: path
 *         name: name
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Users with the given role name
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/User'
 */
router.get('/find-by-role-name/:name', verifyToken, UserController.getUserByRoleName);

/**
 * @swagger
 * /api/user/find/{id}:
 *   get:
 *     summary: Get user by ID
 *     tags: [User]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: User data
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 */
router.get('/find/:id', verifyToken, UserController.getUserById);

/**
 * @swagger
 * /api/user/create:
 *   post:
 *     summary: Create a new user
 *     tags: [User]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/User'
 *     responses:
 *       201:
 *         description: Created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 */
router.post('/create', verifyToken, UserController.createUser);

// /**
//  * @swagger
//  * /api/user/suspend:
//  *   post:
//  *     summary: Suspend a user
//  *     tags: [User]
//  *     requestBody:
//  *       required: true
//  *       content:
//  *         application/json:
//  *           schema:
//  *             type: object
//  *             properties:
//  *               userId:
//  *                 type: integer
//  *                 example: 3
//  *               suspendedUntil:
//  *                 type: string
//  *                 format: date-time
//  *                 example: '2025-12-31T23:59:59Z'
//  *     responses:
//  *       200:
//  *         description: User suspended
//  */
// router.post('/suspend', UserController.suspendUser);

/**
 * @swagger
 * /api/user/update/{id}:
 *   put:
 *     summary: Update user details
 *     tags: [User]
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
 *             $ref: '#/components/schemas/User'
 *     responses:
 *       200:
 *         description: User updated
 */
router.put('/update/:id', verifyToken, UserController.updateUser);

/**
 * @swagger
 * /api/user/delete/{id}:
 *   delete:
 *     summary: Delete a user
 *     tags: [User]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: User deleted
 */
router.delete('/delete/:id', verifyToken, UserController.deleteUser);

/**
 * @swagger
 * /api/user/update-status/{id}:
 *   delete:
 *     summary: Updater user status (active/inactive)
 *     tags: [User]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: User status updated
 */
router.put('/update-status/:id', verifyToken, UserController.updateStatus);

/**
 * @swagger
 * /api/user/change-password:
 *   put:
 *     summary: Change user's own password (requires old password)
 *     tags: [User]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - oldPassword
 *               - newPassword
 *             properties:
 *               oldPassword:
 *                 type: string
 *                 example: oldpass123
 *               newPassword:
 *                 type: string
 *                 example: newpass123
 *     responses:
 *       200:
 *         description: Password changed successfully
 *       400:
 *         description: Old password is incorrect or validation error
 */
router.put('/change-password', verifyToken, UserController.changePassword);

/**
 * @swagger
 * /api/user/admin-change-password:
 *   put:
 *     summary: Admin change user password (no old password required)
 *     tags: [User]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userId
 *               - newPassword
 *             properties:
 *               userId:
 *                 type: integer
 *                 example: 5
 *               newPassword:
 *                 type: string
 *                 example: newpass123
 *     responses:
 *       200:
 *         description: Password changed successfully by admin
 *       403:
 *         description: Unauthorized - Admin/SuperAdmin only
 *       404:
 *         description: User not found
 */
router.put('/admin-change-password', verifyToken, checkRole(['SUPER_ADMIN', 'ADMIN']), UserController.adminChangePassword);

module.exports = router;