const VoterService = require('../services/voterService');
const { success, error } = require('../utils/responseHelper');
const CONSTANTS = require('../utils/constants');

class VoterController {
  static async getAllVoters(req, res, next) {
    try {
      const filters = {
        wardId: req.query.wardId,
        gender: req.query.gender,
        isPotentialVoter: req.query.isPotentialVoter,
        search: req.query.search
      };

      const voters = await VoterService.getAllVoters(filters);
      success(res, voters);
    } catch (err) {
      next(err);
    }
  }

  static async getVoterById(req, res, next) {
    try {
      const voter = await VoterService.getVoterById(req.params.id);
      
      if (!voter) {
        return error(res, CONSTANTS.CODE.NOT_FOUND, "Voter not found");
      }

      success(res, voter);
    } catch (err) {
      next(err);
    }
  }

  static async getVotersByWard(req, res, next) {
    try {
      const { wardId } = req.params;
      const voters = await VoterService.getVotersByWardId(wardId);
      success(res, voters);
    } catch (err) {
      next(err);
    }
  }

  static async createVoter(req, res, next) {
    try {
      const requiredFields = ['name', 'gender', 'cnic', 'wardId'];
      for (const field of requiredFields) {
        if (!req.body[field]) {
          return error(res, CONSTANTS.CODE.ERROR, `${field} is required field`);
        }
      }

      // Skip duplicate check for dummy CNICs
      const dummyCNICs = ['000000000000', '0000000000000', '0'];
      const cleanedCnic = String(req.body.cnic).replace(/[^0-9]/g, '');
      
      if (!dummyCNICs.includes(cleanedCnic)) {
        const exist = await VoterService.getVoterByCnic(cleanedCnic);
        if (exist) {
          return error(res, CONSTANTS.CODE.ALREADY_EXISTS, "Voter with this CNIC already exists");
        }
      }

      // Clean CNIC before storing
      const voterData = { ...req.body, cnic: cleanedCnic };
      const voter = await VoterService.createVoter(voterData);
      success(res, voter);
    } catch (err) {
      next(err);
    }
  }

  static async updateVoter(req, res, next) {
    try {
      const { id } = req.params;

      // Prepare update data
      const updateData = { ...req.body };
      
      if (req.body.cnic) {
        // Skip duplicate check for dummy CNICs
        const dummyCNICs = ['000000000000', '0000000000000', '0'];
        const cleanedCnic = String(req.body.cnic).replace(/[^0-9]/g, '');
        
        if (!dummyCNICs.includes(cleanedCnic)) {
          const exist = await VoterService.getVoterByCnic(cleanedCnic);
          if (exist && exist.id !== parseInt(id)) {
            return error(res, CONSTANTS.CODE.ALREADY_EXISTS, "Voter with this CNIC already exists");
          }
        }
        
        // Clean CNIC before storing
        updateData.cnic = cleanedCnic;
      }

      const result = await VoterService.updateVoter(id, updateData);

      if (result[0] === 0) {
        return error(res, CONSTANTS.CODE.NOT_FOUND, "Voter not found");
      }

      success(res, 'Voter updated successfully', {});
    } catch (err) {
      next(err);
    }
  }

  static async deleteVoter(req, res, next) {
    try {
      const { id } = req.params;

      const result = await VoterService.deleteVoter(id);

      if (result[0] === 0) {
        return error(res, CONSTANTS.CODE.NOT_FOUND, "Voter not found");
      }

      success(res, 'Voter deleted successfully', {});
    } catch (err) {
      next(err);
    }
  }

  static async deleteAllVoters(req, res, next) {
    try {
      const result = await VoterService.deleteAllVoters();
      success(res, 'All voters deleted successfully', { deletedCount: result });
    } catch (err) {
      next(err);
    }
  }

  static async bulkCreateVoters(req, res, next) {
    try {
      const { voters } = req.body;

      if (!voters || !Array.isArray(voters) || voters.length === 0) {
        return error(res, CONSTANTS.CODE.ERROR, "Voters array is required");
      }

      const result = await VoterService.bulkCreateVoters(voters);
      success(res, result);
    } catch (err) {
      next(err);
    }
  }

  static async getPotentialVotersNotVotedByWardId(req, res, next) {
    try {
      const { wardId } = req.params;
      const voters = await VoterService.getPotentialVotersNotVotedByWardId(wardId);
      success(res, voters);
    } catch (err) {
      next(err);
    }
  }

  static async getAllVotersWithPagination(req, res, next) {
    try {
      const filters = {
        page: req.query.page,
        limit: req.query.limit,
        wardId: req.query.wardId,
        gender: req.query.gender,
        isPotentialVoter: req.query.isPotentialVoter,
        serialNumber: req.query.serialNumber,
        area: req.query.area,
        address: req.query.address,
        name: req.query.name,
        search: req.query.search
      };

      const result = await VoterService.getAllVotersWithPagination(filters);
      success(res, result);
    } catch (err) {
      next(err);
    }
  }

  static async uploadVotersCSV(req, res, next) {
    const fs = require('fs');
    const csv = require('csv-parser');

    try {
      if (!req.file) {
        return error(res, CONSTANTS.CODE.ERROR, "CSV file is required");
      }

      if (!req.body.wardId) {
        return error(res, CONSTANTS.CODE.ERROR, "Ward ID is required");
      }

      const wardId = parseInt(req.body.wardId);
      const votersData = [];
      const validGenders = ['Male', 'Female', 'Other'];

      // Read and parse CSV file (handles both comma and semicolon separators)
      fs.createReadStream(req.file.path)
        .pipe(csv({ separator: ',' }))
        .on('data', (row) => {
          // Map CSV columns to database fields
          const rowData = {
            serialNumber: row.Serial ? parseInt(String(row.Serial).trim()) : null,
            omNumber: row.OM ? String(row.OM).trim() : null,
            name: row.Name ? String(row.Name).trim() : null,
            description: row.Description ? String(row.Description).trim() : null,
            address: row.Address ? String(row.Address).trim() : null,
            area: row.Area ? String(row.Area).trim() : null,
            gender: row.Gender ? String(row.Gender).trim() : null,
            cnic: row.CNIC ? String(row.CNIC).replace(/[^0-9]/g, '').trim() : null,
            isPotentialVoter: row.isPotentialVoter === 'true' || row.isPotentialVoter === '1' || row.isPotentialVoter === 'TRUE',
            wardId: wardId // Add wardId to each voter record
          };
          
          votersData.push(rowData);
        })
        .on('end', async () => {
          try {
            // Validate data after CSV parsing is complete
            if (votersData.length === 0) {
              fs.unlinkSync(req.file.path);
              return error(res, CONSTANTS.CODE.ERROR, "CSV file is empty");
            }

            // Validate each row
            for (let i = 0; i < votersData.length; i++) {
              const row = votersData[i];
              
              if (!row.name || !row.gender || !row.cnic) {
                fs.unlinkSync(req.file.path);
                return error(res, CONSTANTS.CODE.ERROR, `Row ${i + 2}: Name, Gender, and CNIC are required`);
              }

              if (!validGenders.includes(row.gender)) {
                fs.unlinkSync(req.file.path);
                return error(res, CONSTANTS.CODE.ERROR, `Row ${i + 2}: Invalid gender. Must be Male, Female, or Other`);
              }
            }

            // Upload to database
            console.log('Uploading voters to database...', votersData?.[0]);
            const result = await VoterService.bulkUploadVotersFromFile(votersData, wardId);

            // Delete uploaded file after processing
            fs.unlinkSync(req.file.path);

            success(res, { 
              message: 'Voters uploaded successfully', 
              count: result.length,
              voters: result 
            });
          } catch (err) {
            // Delete uploaded file if exists
            if (fs.existsSync(req.file.path)) {
              fs.unlinkSync(req.file.path);
            }
            
            if (err.message.includes('Duplicate CNICs') || err.message.includes('Row') || err.message.includes('Ward not found')) {
              return error(res, CONSTANTS.CODE.ERROR, err.message);
            }
            
            next(err);
          }
        })
        .on('error', (err) => {
          if (fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
          }
          return error(res, CONSTANTS.CODE.ERROR, `CSV parsing error: ${err.message}`);
        });

    } catch (err) {
      // Delete uploaded file if exists
      if (req.file && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      
      next(err);
    }
  }

  static async updateVotersCSV(req, res, next) {
    const fs = require('fs');
    const csv = require('csv-parser');
    
    try {
      if (!req.file) {
        return error(res, CONSTANTS.CODE.ERROR, "No file uploaded");
      }

      const votersData = [];
      const validGenders = ['Male', 'Female', 'Other'];

      fs.createReadStream(req.file.path)
        .pipe(csv({ separator: ',' }))
        .on('data', (row) => {
          // Map CSV columns to database fields - only include fields that are present
          const rowData = {
            omNumber: row.OM ? String(row.OM).trim() : null
          };
          
          // Only add fields that exist in CSV
          if (row.Serial !== undefined && row.Serial !== '') {
            rowData.serialNumber = parseInt(String(row.Serial).trim());
          }
          if (row.Name !== undefined && row.Name !== '') {
            rowData.name = String(row.Name).trim();
          }
          if (row.Description !== undefined) {
            rowData.description = String(row.Description).trim();
          }
          if (row.Address !== undefined) {
            rowData.address = String(row.Address).trim();
          }
          if (row.Area !== undefined) {
            rowData.area = String(row.Area).trim();
          }
          if (row.Gender !== undefined && row.Gender !== '') {
            rowData.gender = String(row.Gender).trim();
          }
          if (row.CNIC !== undefined && row.CNIC !== '') {
            rowData.cnic = String(row.CNIC).replace(/[^0-9]/g, '').trim();
          }
          if (row.isPotentialVoter !== undefined && row.isPotentialVoter !== '') {
            rowData.isPotentialVoter = row.isPotentialVoter === 'true' || row.isPotentialVoter === '1' || row.isPotentialVoter === 'TRUE';
          }
          if (row.wardId !== undefined && row.wardId !== '') {
            rowData.wardId = parseInt(String(row.wardId).trim());
          }
          
          votersData.push(rowData);
        })
        .on('end', async () => {
          try {
            // Validate data after CSV parsing is complete
            if (votersData.length === 0) {
              fs.unlinkSync(req.file.path);
              return error(res, CONSTANTS.CODE.ERROR, "CSV file is empty");
            }

            // Validate each row
            for (let i = 0; i < votersData.length; i++) {
              const row = votersData[i];
              
              if (!row.omNumber) {
                fs.unlinkSync(req.file.path);
                return error(res, CONSTANTS.CODE.ERROR, `Row ${i + 2}: OM Number is required for update`);
              }

              if (row.gender && !validGenders.includes(row.gender)) {
                fs.unlinkSync(req.file.path);
                return error(res, CONSTANTS.CODE.ERROR, `Row ${i + 2}: Invalid gender. Must be Male, Female, or Other`);
              }
            }

            // Update in database
            const result = await VoterService.bulkUpdateVotersFromFile(votersData);

            // Delete uploaded file after processing
            fs.unlinkSync(req.file.path);

            success(res, { 
              message: 'Voters updated successfully', 
              updated: result.updated,
              notFound: result.notFound,
              errors: result.errors,
              totalProcessed: votersData.length
            });
          } catch (err) {
            // Delete uploaded file if exists
            if (fs.existsSync(req.file.path)) {
              fs.unlinkSync(req.file.path);
            }
            
            if (err.message.includes('Ward not found') || err.message.includes('Row')) {
              return error(res, CONSTANTS.CODE.ERROR, err.message);
            }
            
            next(err);
          }
        })
        .on('error', (err) => {
          if (fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
          }
          next(err);
        });
    } catch (err) {
      // Delete uploaded file if exists
      if (req.file && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      
      next(err);
    }
  }
}

module.exports = VoterController;
