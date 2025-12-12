const express = require('express');
const verifyToken = require('../utils/verifyToken');
const VoterController = require('../controllers/voterController');
const checkRole = require('../utils/checkRole');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Voter
 *   description: Voter management
 */

/**
 * @swagger
 * /api/voter/create:
 *   post:
 *     summary: Create a new voter
 *     tags: [Voter]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - gender
 *               - cnic
 *               - wardId
 *             properties:
 *               name:
 *                 type: string
 *               gender:
 *                 type: string
 *                 enum: [Male, Female, Other]
 *               area:
 *                 type: string
 *               address:
 *                 type: string
 *               omNumber:
 *                 type: string
 *               wardId:
 *                 type: integer
 *               cnic:
 *                 type: string
 *               serialNumber:
 *                 type: string
 *               isPotentialVoter:
 *                 type: boolean
 *     responses:
 *       201:
 *         description: Voter created successfully
 */
router.post('/create', verifyToken, VoterController.createVoter);

/**
 * @swagger
 * /api/voter/bulk-create:
 *   post:
 *     summary: Bulk create voters
 *     tags: [Voter]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - voters
 *             properties:
 *               voters:
 *                 type: array
 *                 items:
 *                   type: object
 *     responses:
 *       201:
 *         description: Voters created successfully
 */
router.post('/bulk-create', verifyToken, checkRole(['SUPER_ADMIN', 'ADMIN']), VoterController.bulkCreateVoters);

/**
 * @swagger
 * /api/voter/upload-csv:
 *   post:
 *     summary: Upload voters from CSV file
 *     tags: [Voter]
 *     consumes:
 *       - multipart/form-data
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - file
 *               - wardId
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *                 description: CSV file with columns - Serial, OM, Name, Description, Address, Area, Gender, CNIC, isPotentialVoter
 *               wardId:
 *                 type: integer
 *                 description: Ward ID to assign all voters to
 *     responses:
 *       200:
 *         description: Voters uploaded successfully
 *       400:
 *         description: Invalid file or data
 */
const uploadCSV = require('../middlewares/uploadExcel');
router.post('/upload-csv', verifyToken, checkRole(['SUPER_ADMIN', 'ADMIN']), uploadCSV.single('file'), VoterController.uploadVotersCSV);

/**
 * @swagger
 * /api/voter/update-csv:
 *   post:
 *     summary: Update voters from CSV file by OM Number
 *     tags: [Voter]
 *     consumes:
 *       - multipart/form-data
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - file
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *                 description: CSV file with OM column (required) and any combination of optional columns - Serial, Name, Description, Address, Area, Gender, CNIC, isPotentialVoter, wardId
 *     responses:
 *       200:
 *         description: Voters updated successfully with statistics
 *       400:
 *         description: Invalid file or data
 */
router.post('/update-csv', verifyToken, checkRole(['SUPER_ADMIN', 'ADMIN']), uploadCSV.single('file'), VoterController.updateVotersCSV);

/**
 * @swagger
 * /api/voter/find:
 *   get:
 *     summary: Get all voters with filters
 *     tags: [Voter]
 *     parameters:
 *       - in: query
 *         name: wardId
 *         schema:
 *           type: integer
 *       - in: query
 *         name: gender
 *         schema:
 *           type: string
 *           enum: [Male, Female, Other]
 *       - in: query
 *         name: isPotentialVoter
 *         schema:
 *           type: boolean
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of voters
 */
router.get('/find', verifyToken, VoterController.getAllVoters);

/**
 * @swagger
 * /api/voter/paginated:
 *   get:
 *     summary: Get all voters with pagination and advanced filters
 *     tags: [Voter]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *       - in: query
 *         name: wardId
 *         schema:
 *           type: integer
 *       - in: query
 *         name: gender
 *         schema:
 *           type: string
 *           enum: [Male, Female, Other]
 *       - in: query
 *         name: isPotentialVoter
 *         schema:
 *           type: boolean
 *       - in: query
 *         name: serialNumber
 *         schema:
 *           type: integer
 *       - in: query
 *         name: area
 *         schema:
 *           type: string
 *       - in: query
 *         name: address
 *         schema:
 *           type: string
 *       - in: query
 *         name: name
 *         schema:
 *           type: string
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *           description: Search across name, cnic, omNumber, area, and address
 *     responses:
 *       200:
 *         description: Paginated list of voters with pagination metadata
 */
router.get('/paginated', verifyToken, VoterController.getAllVotersWithPagination);

/**
 * @swagger
 * /api/voter/find/{id}:
 *   get:
 *     summary: Get voter by ID
 *     tags: [Voter]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Voter details
 *       404:
 *         description: Voter not found
 */
router.get('/find/:id', verifyToken, VoterController.getVoterById);

/**
 * @swagger
 * /api/voter/ward/{wardId}:
 *   get:
 *     summary: Get all voters by ward ID
 *     tags: [Voter]
 *     parameters:
 *       - in: path
 *         name: wardId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: List of voters in the ward
 */
router.get('/ward/:wardId', verifyToken, VoterController.getVotersByWard);

/**
 * @swagger
 * /api/voter/potential-not-voted/ward/{wardId}:
 *   get:
 *     summary: Get potential voters who have not voted yet by ward ID
 *     tags: [Voter]
 *     parameters:
 *       - in: path
 *         name: wardId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: List of potential voters who have not voted in the ward
 */
router.get('/potential-not-voted/ward/:wardId', verifyToken, VoterController.getPotentialVotersNotVotedByWardId);

/**
 * @swagger
 * /api/voter/update/{id}:
 *   put:
 *     summary: Update voter
 *     tags: [Voter]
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
 *               name:
 *                 type: string
 *               gender:
 *                 type: string
 *                 enum: [Male, Female, Other]
 *               area:
 *                 type: string
 *               address:
 *                 type: string
 *               omNumber:
 *                 type: string
 *               wardId:
 *                 type: integer
 *               cnic:
 *                 type: string
 *               serialNumber:
 *                 type: string
 *               isPotentialVoter:
 *                 type: boolean
 *               status:
 *                 type: string
 *                 enum: [active, inactive]
 *     responses:
 *       200:
 *         description: Voter updated successfully
 *       404:
 *         description: Voter not found
 */
router.put('/update/:id', verifyToken, VoterController.updateVoter);

/**
 * @swagger
 * /api/voter/delete/{id}:
 *   delete:
 *     summary: Delete voter
 *     tags: [Voter]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Voter deleted successfully
 *       404:
 *         description: Voter not found
 */
router.delete('/delete/:id', verifyToken, VoterController.deleteVoter);

/**
 * @swagger
 * /api/voter/delete-all:
 *   delete:
 *     summary: Delete all voters (SUPER_ADMIN only)
 *     tags: [Voter]
 *     responses:
 *       200:
 *         description: All voters deleted successfully
 */
router.delete('/delete-all', verifyToken, checkRole(['SUPER_ADMIN']), VoterController.deleteAllVoters);

module.exports = router;
