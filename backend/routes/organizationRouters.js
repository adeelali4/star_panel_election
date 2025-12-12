const express = require('express');
const OrganizationController = require('../controllers/organizationController');
const upload = require('../middlewares/upload');
const verifyToken = require('../utils/verifyToken');
const checkRole = require('../utils/checkRole');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Organization
 *   description: Organization management
 */


/**
 * @swagger
 * /api/organization/create:
 *   post:
 *     summary: Create a new organization
 *     tags: [Organization]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               email:
 *                 type: string
 *               contact:
 *                 type: string
 *               ntn:
 *                 type: string
 *               status:
 *                 type: string
 *               logo:
 *                 type: string
 *                 format: binary
 *                 description: Organization logo image file
 *     responses:
 *       201:
 *         description: Organization created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Organization'
 */
router.post('/create', verifyToken, checkRole(["SUPER_ADMIN"]), upload.single('logo'), OrganizationController.createOrganization);

/**
 * @swagger
 * /api/organization/find:
 *   get:
 *     summary: Get all organizations
 *     tags: [Organization]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of organizations
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Organization'
 */
router.get('/find', verifyToken, checkRole(["SUPER_ADMIN"]), OrganizationController.getAllOrganizations);

/**
 * @swagger
 * /api/organization/find/{id}:
 *   get:
 *     summary: Get organization by ID
 *     tags: [Organization]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         description: Organization ID
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Organization details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Organization'
 */
router.get('/find/:id', verifyToken, checkRole(["SUPER_ADMIN"]), OrganizationController.getOrganizationById);

/**
 * @swagger
 * /api/organization/find-by-user:
 *   get:
 *     summary: Get organizations accessible by the logged-in user
 *     tags: [Organization]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of organizations accessible by user
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Organization'
 */
router.get('/find-by-user', verifyToken, OrganizationController.getOrganizationByUser);

/**
 * @swagger
 * /api/organization/update/{id}:
 *   put:
 *     summary: Update organization by ID
 *     tags: [Organization]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         description: Organization ID
 *         required: true
 *         schema:
 *           type: integer
*     requestBody:
*       required: true
*       content:
*         multipart/form-data:
*           schema:
*             type: object
*             properties:
*               name:
*                 type: string
*               description:
*                 type: string
*               email:
*                 type: string
*               contact:
*                 type: string
*               ntn:
*                 type: string
*               status:
*                 type: string
*               logo:
*                 type: string
*                 format: binary
*                 description: Organization logo image file
 *     responses:
 *       200:
 *         description: Organization updated successfully
 */
router.put('/update/:id', verifyToken, checkRole(["SUPER_ADMIN"]), upload.single('logo'), OrganizationController.updateOrganization);

/**
 * @swagger
 * /api/organization/delete/{id}:
 *   delete:
 *     summary: Delete organization by ID
 *     tags: [Organization]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         description: Organization ID
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Organization deleted successfully
 */
router.delete('/delete/:id', verifyToken, checkRole(["SUPER_ADMIN"]), OrganizationController.deleteOrganization);

/**
 * @swagger
 * /api/user/update-status/{id}:
 *   delete:
 *     summary: Updater organization status (active/inactive)
 *     tags: [Organization]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Organization status updated
 */
router.put('/update-status/:id', verifyToken, OrganizationController.updateStatus);

module.exports = router;
