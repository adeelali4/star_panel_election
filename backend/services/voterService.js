const { Voter, Ward, VoterCast, User } = require('../models');
const { Op } = require("sequelize");

class VoterService {
  static async getAllVoters(filters = {}) {
    const where = { status: { [Op.ne]: 'deleted' } };

    if (filters.wardId) {
      where.wardId = filters.wardId;
    }

    if (filters.gender) {
      where.gender = filters.gender;
    }

    if (filters.isPotentialVoter !== undefined) {
      where.isPotentialVoter = filters.isPotentialVoter;
    }

    if (filters.search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${filters.search}%` } },
        { cnic: { [Op.like]: `%${filters.search}%` } },
        { omNumber: { [Op.like]: `%${filters.search}%` } }
      ];
    }

    return await Voter.findAll({
      where,
      include: [
        {
          model: Ward,
          attributes: ['id', 'wardName', 'code']
        },
        {
          model: VoterCast,
          required: false,
          include: [
            {
              model: User,
              as: 'castedByUser',
              attributes: ['id', 'firstName', 'lastName']
            }
          ]
        }
      ],
      order: [['name', 'ASC']]
    });
  }

  static async getVoterById(id) {
    return await Voter.findByPk(id, {
      include: [
        {
          model: Ward,
          attributes: ['id', 'wardName', 'code']
        },
        {
          model: VoterCast,
          required: false,
          include: [
            {
              model: User,
              as: 'castedByUser',
              attributes: ['id', 'firstName', 'lastName']
            }
          ]
        }
      ]
    });
  }

  static async createVoter(data) {
    return await Voter.create(data);
  }

  static async updateVoter(id, data) {
    return await Voter.update(data, { where: { id } });
  }

  static async getAllVotersWithPagination(filters = {}) {
    const page = parseInt(filters.page) || 1;
    const limit = parseInt(filters.limit) || 10;
    const offset = (page - 1) * limit;

    const where = { status: { [Op.ne]: 'deleted' } };

    if (filters.wardId) {
      where.wardId = filters.wardId;
    }

    if (filters.gender) {
      where.gender = filters.gender;
    }

    if (filters.isPotentialVoter !== undefined) {
      where.isPotentialVoter = filters.isPotentialVoter;
    }

    if (filters.serialNumber) {
      const serialNum = parseInt(filters.serialNumber);
      if (!isNaN(serialNum)) {
        where.serialNumber = serialNum;
      }
    }

    if (filters.area) {
      where.area = { [Op.like]: `%${filters.area}%` };
    }

    if (filters.address) {
      where.address = { [Op.like]: `%${filters.address}%` };
    }

    if (filters.name) {
      where.name = { [Op.like]: `%${filters.name}%` };
    }

    if (filters.search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${filters.search}%` } },
        { cnic: { [Op.like]: `%${filters.search}%` } },
        { omNumber: { [Op.like]: `%${filters.search}%` } },
        { area: { [Op.like]: `%${filters.search}%` } },
        { address: { [Op.like]: `%${filters.search}%` } }
      ];
    }

    const { count, rows } = await Voter.findAndCountAll({
      where,
      include: [
        {
          model: Ward,
          attributes: ['id', 'wardName', 'code']
        },
        {
          model: VoterCast,
          required: false,
          include: [
            {
              model: User,
              as: 'castedByUser',
              attributes: ['id', 'firstName', 'lastName']
            }
          ]
        }
      ],
      limit,
      offset,
      order: [['id', 'DESC']],
      distinct: true
    });

    return {
      data: rows,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        totalRecords: count,
        limit: limit
      }
    };
  }

  static async deleteVoter(id) {
    return await Voter.update(
      { status: 'deleted' },
      { where: { id } }
    );
  }

  static async deleteAllVoters() {
    // Use destroy without truncate to handle foreign key constraints
    return await Voter.destroy({ where: {} });
  }

  static async getVoterByCnic(cnic) {
    return await Voter.findOne({ where: { cnic } });
  }

  static async getVotersByWardId(wardId) {
    return await Voter.findAll({
      where: {
        wardId,
        status: { [Op.ne]: 'deleted' }
      },
      include: [
        {
          model: Ward,
          attributes: ['id', 'wardName', 'code']
        },
        {
          model: VoterCast,
          required: false,
          include: [
            {
              model: User,
              as: 'castedByUser',
              attributes: ['id', 'firstName', 'lastName']
            }
          ]
        }
      ],
      order: [['serialNumber', 'ASC']]
    });
  }

  static async bulkCreateVoters(votersData) {
    return await Voter.bulkCreate(votersData);
  }

  static async bulkUploadVotersFromFile(votersData, wardId) {
    // Validate ward exists
    const ward = await Ward.findByPk(wardId);
    if (!ward) {
      throw new Error('Ward not found');
    }

    // Prepare voters data
    const voters = votersData.map(row => ({
      serialNumber: row.serialNumber || null,
      omNumber: row.omNumber || null,
      name: row.name,
      description: row.description || null,
      address: row.address || null,
      area: row.area || null,
      gender: row.gender,
      cnic: row.cnic,
      isPotentialVoter: row.isPotentialVoter || false,
      wardId: wardId,
      status: 'active'
    }));

    // Check for duplicate CNICs in database (excluding dummy CNICs)
    const dummyCNICs = ['000000000000', '0000000000000', '0'];
    const cnics = voters
      .map(v => v.cnic)
      .filter(c => c && !dummyCNICs.includes(c));
    
    if (cnics.length > 0) {
      const existingVoters = await Voter.findAll({
        where: { cnic: { [Op.in]: cnics } },
        attributes: ['cnic']
      });
      
      const existingCnics = new Set(existingVoters.map(v => v.cnic));
      const duplicates = voters.filter(v => existingCnics.has(v.cnic) && !dummyCNICs.includes(v.cnic));
      
      if (duplicates.length > 0) {
        throw new Error(`Duplicate CNICs found: ${duplicates.map(v => v.cnic).join(', ')}`);
      }
    }

    // Bulk insert
    return await Voter.bulkCreate(voters, { validate: true });
  }

  static async getPotentialVotersNotVotedByWardId(wardId) {
    return await Voter.findAll({
      where: {
        wardId,
        status: { [Op.ne]: 'deleted' },
        isPotentialVoter: true,
        '$voter_cast.id$': null
      },
      include: [
        {
          model: Ward,
          attributes: ['id', 'wardName', 'code']
        },
        {
          model: VoterCast,
          required: false,
          include: [
            {
              model: User,
              as: 'castedByUser',
              attributes: ['id', 'firstName', 'lastName']
            }
          ]
        }
      ],
      order: [['name', 'ASC']]
    });
  }

  static async bulkUpdateVotersFromFile(votersData) {
    const dummyCNICs = ['000000000000', '0000000000000', '0'];
    const results = {
      updated: 0,
      notFound: [],
      errors: []
    };

    // Process each voter update
    for (const row of votersData) {
      try {
        if (!row.omNumber) {
          results.errors.push({ row, error: 'OM Number is required for update' });
          continue;
        }

        // Find voter by OM Number
        const voter = await Voter.findOne({ 
          where: { 
            omNumber: row.omNumber,
            status: { [Op.ne]: 'deleted' }
          } 
        });

        if (!voter) {
          results.notFound.push(row.omNumber);
          continue;
        }

        // Check CNIC duplicate (if CNIC is being updated and not a dummy)
        if (row.cnic && row.cnic !== voter.cnic && !dummyCNICs.includes(row.cnic)) {
          const existingCnic = await Voter.findOne({
            where: {
              cnic: row.cnic,
              id: { [Op.ne]: voter.id }
            }
          });

          if (existingCnic) {
            results.errors.push({ 
              omNumber: row.omNumber, 
              error: `CNIC ${row.cnic} already exists` 
            });
            continue;
          }
        }

        // Update voter - only update fields that are provided
        const updateData = {};
        if (row.serialNumber !== undefined) updateData.serialNumber = row.serialNumber;
        if (row.name) updateData.name = row.name;
        if (row.description !== undefined) updateData.description = row.description;
        if (row.address !== undefined) updateData.address = row.address;
        if (row.area !== undefined) updateData.area = row.area;
        if (row.gender) updateData.gender = row.gender;
        if (row.cnic) updateData.cnic = row.cnic;
        if (row.isPotentialVoter !== undefined) updateData.isPotentialVoter = row.isPotentialVoter;
        if (row.wardId !== undefined) updateData.wardId = row.wardId;

        await voter.update(updateData);

        results.updated++;
      } catch (err) {
        results.errors.push({ 
          omNumber: row.omNumber, 
          error: err.message 
        });
      }
    }

    return results;
  }
}

module.exports = VoterService;
