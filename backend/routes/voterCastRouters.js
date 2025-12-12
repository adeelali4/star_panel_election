const express = require('express');
const verifyToken = require('../utils/verifyToken');
const VoterCastController = require('../controllers/voterCastController');
const checkRole = require('../utils/checkRole');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: VoterCast
 *   description: Voter cast management
 */

/**
 * @swagger
 * /api/voter-cast/mark:
 *   post:
 *     summary: Mark a voter as having cast their vote
 *     tags: [VoterCast]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - voterId
 *             properties:
 *               voterId:
 *                 type: integer
 *               remarks:
 *                 type: string
 *     responses:
 *       201:
 *         description: Voter marked as cast successfully
 *       409:
 *         description: Voter has already cast their vote
 */
router.post('/mark', verifyToken, VoterCastController.markVoterAsCast);

/**
 * @swagger
 * /api/voter-cast/find:
 *   get:
 *     summary: Get all casted voters with filters
 *     tags: [VoterCast]
 *     parameters:
 *       - in: query
 *         name: wardId
 *         schema:
 *           type: integer
 *       - in: query
 *         name: castedBy
 *         schema:
 *           type: integer
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date-time
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date-time
 *     responses:
 *       200:
 *         description: List of casted voters
 */
router.get('/find', verifyToken, VoterCastController.getAllCastedVoters);

/**
 * @swagger
 * /api/voter-cast/find/{id}:
 *   get:
 *     summary: Get voter cast record by ID
 *     tags: [VoterCast]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Voter cast record details
 *       404:
 *         description: Voter cast record not found
 */
router.get('/find/:id', verifyToken, VoterCastController.getCastedVoterById);

/**
 * @swagger
 * /api/voter-cast/check/{voterId}:
 *   get:
 *     summary: Check if a voter has already cast their vote
 *     tags: [VoterCast]
 *     parameters:
 *       - in: path
 *         name: voterId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Returns whether voter has cast or not
 */
router.get('/check/:voterId', verifyToken, VoterCastController.checkIfVoterCasted);

/**
 * @swagger
 * /api/voter-cast/stats:
 *   get:
 *     summary: Get voter cast statistics
 *     tags: [VoterCast]
 *     parameters:
 *       - in: query
 *         name: wardId
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Voter cast statistics including turnout percentage
 */
router.get('/stats', verifyToken, VoterCastController.getVoterCastStats);

/**
 * @swagger
 * /api/voter-cast/detailed-stats:
 *   get:
 *     summary: Get detailed voter cast statistics ward-wise and overall
 *     tags: [VoterCast]
 *     parameters:
 *       - in: query
 *         name: wardId
 *         schema:
 *           type: integer
 *         description: Optional ward ID to get stats for specific ward only
 *     responses:
 *       200:
 *         description: Detailed statistics including ward-wise breakdown and overall summary, or specific ward stats if wardId is provided
 */
router.get('/detailed-stats', verifyToken, VoterCastController.getDetailedStats);

/**
 * @swagger
 * /api/voter-cast/my-casted-voters:
 *   get:
 *     summary: Get all voters casted by the current logged-in user
 *     tags: [VoterCast]
 *     responses:
 *       200:
 *         description: List of voters casted by the current user, ordered by latest first
 */
router.get('/my-casted-voters', verifyToken, VoterCastController.getAllCastedVotersByCastedUser);

/**
 * @swagger
 * /api/voter-cast/delete/{id}:
 *   delete:
 *     summary: Delete a voter cast record
 *     tags: [VoterCast]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Voter cast record deleted successfully
 *       404:
 *         description: Voter cast record not found
 */
router.delete('/delete/:id', verifyToken, checkRole(['SUPER_ADMIN', 'ADMIN']), VoterCastController.deleteCast);

/**
 * @swagger
 * /api/voter-cast/delete-all:
 *   delete:
 *     summary: Delete all voter cast records (SUPER_ADMIN only)
 *     tags: [VoterCast]
 *     responses:
 *       200:
 *         description: All voter cast records deleted successfully
 */
router.delete('/delete-all', verifyToken, checkRole(['SUPER_ADMIN']), VoterCastController.deleteAllCasts);

module.exports = router;
