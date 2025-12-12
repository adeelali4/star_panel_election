const { VoterCast, Voter, Ward, User } = require('../models');
const { Op } = require("sequelize");

class VoterCastService {
  static async markVoterAsCast(voterId, castedBy, remarks = null) {
    // Check if voter already casted
    const existingCast = await VoterCast.findOne({ where: { voterId } });
    if (existingCast) {
      throw new Error('Voter has already cast their vote');
    }

    return await VoterCast.create({
      voterId,
      castedBy,
      remarks
    });
  }

  static async getAllCastedVoters(filters = {}) {
    const where = {};

    if (filters.wardId) {
      where['$voter.wardId$'] = filters.wardId;
    }

    if (filters.castedBy) {
      where.castedBy = filters.castedBy;
    }

    if (filters.startDate && filters.endDate) {
      where.castedAt = {
        [Op.between]: [filters.startDate, filters.endDate]
      };
    } else if (filters.startDate) {
      where.castedAt = {
        [Op.gte]: filters.startDate
      };
    } else if (filters.endDate) {
      where.castedAt = {
        [Op.lte]: filters.endDate
      };
    }

    return await VoterCast.findAll({
      where,
      include: [
        {
          model: Voter,
          include: [
            {
              model: Ward,
              attributes: ['id', 'wardName', 'code']
            }
          ]
        },
        {
          model: User,
          as: 'castedByUser',
          attributes: ['id', 'firstName', 'lastName', 'email']
        }
      ],
      order: [['castedAt', 'DESC']]
    });
  }

  static async getCastedVoterById(id) {
    return await VoterCast.findByPk(id, {
      include: [
        {
          model: Voter,
          include: [
            {
              model: Ward,
              attributes: ['id', 'wardName', 'code']
            }
          ]
        },
        {
          model: User,
          as: 'castedByUser',
          attributes: ['id', 'firstName', 'lastName', 'email']
        }
      ]
    });
  }

  static async checkIfVoterCasted(voterId) {
    const cast = await VoterCast.findOne({ where: { voterId } });
    return cast !== null;
  }

  static async getAllCastedVotersByCastedUser(castedBy) {
    return await VoterCast.findAll({
      where: { castedBy },
      include: [
        {
          model: Voter,
          include: [
            {
              model: Ward,
              attributes: ['id', 'wardName', 'code']
            }
          ]
        },
        {
          model: User,
          as: 'castedByUser',
          attributes: ['id', 'firstName', 'lastName', 'email']
        }
      ],
      order: [['castedAt', 'DESC']]
    });
  }

  static async getVoterCastStats(wardId = null) {
    const whereVoter = { status: { [Op.ne]: 'deleted' } };
    const whereCast = {};

    if (wardId) {
      whereVoter.wardId = wardId;
      whereCast['$voter.wardId$'] = wardId;
    }

    const totalVoters = await Voter.count({ where: whereVoter });
    const castedVoters = await VoterCast.count({
      where: whereCast,
      include: [
        {
          model: Voter,
          attributes: []
        }
      ]
    });

    return {
      totalVoters,
      castedVoters,
      remainingVoters: totalVoters - castedVoters,
      turnoutPercentage: totalVoters > 0 ? ((castedVoters / totalVoters) * 100).toFixed(2) : 0
    };
  }

  static async deleteCast(id) {
    return await VoterCast.destroy({ where: { id } });
  }

  static async deleteAllCasts() {
    return await VoterCast.destroy({ where: {}, truncate: true });
  }

  static async getDetailedStats(wardId = null) {
    // If wardId is provided, return stats for that specific ward
    if (wardId) {
      const ward = await Ward.findOne({
        where: { 
          id: wardId,
          status: { [Op.ne]: 'deleted' } 
        }
      });

      if (!ward) {
        throw new Error('Ward not found');
      }

      const totalVoters = await Voter.count({
        where: {
          wardId: ward.id,
          status: { [Op.ne]: 'deleted' }
        }
      });

      const totalPotentialVoters = await Voter.count({
        where: {
          wardId: ward.id,
          status: { [Op.ne]: 'deleted' },
          isPotentialVoter: true
        }
      });

      const castedVoters = await VoterCast.count({
        include: [
          {
            model: Voter,
            where: { wardId: ward.id },
            attributes: []
          }
        ]
      });

      const castedPotentialVoters = await VoterCast.count({
        include: [
          {
            model: Voter,
            where: { 
              wardId: ward.id,
              isPotentialVoter: true
            },
            attributes: []
          }
        ]
      });

      const remainingVoters = totalVoters - castedVoters;
      const remainingPotentialVoters = totalPotentialVoters - castedPotentialVoters;
      const turnoutPercentage = totalVoters > 0 ? ((castedVoters / totalVoters) * 100).toFixed(2) : 0;
      const potentialVoterTurnoutPercentage = totalPotentialVoters > 0 
        ? ((castedPotentialVoters / totalPotentialVoters) * 100).toFixed(2) 
        : 0;

      const wardStats = [{
        wardId: ward.id,
        wardName: ward.wardName,
        wardCode: ward.code,
        totalVoters,
        castedVoters,
        remainingVoters,
        turnoutPercentage,
        totalPotentialVoters,
        castedPotentialVoters,
        remainingPotentialVoters,
        potentialVoterTurnoutPercentage
      }];

      return {
        overall: {
          totalVoters,
          castedVoters,
          remainingVoters,
          turnoutPercentage,
          totalPotentialVoters,
          castedPotentialVoters,
          remainingPotentialVoters,
          potentialVoterTurnoutPercentage
        },
        wardWise: wardStats
      };
    }

    // Get all wards
    const wards = await Ward.findAll({
      where: { status: { [Op.ne]: 'deleted' } },
      order: [['wardName', 'ASC']]
    });

    // Get stats for each ward
    const wardStats = await Promise.all(
      wards.map(async (ward) => {
        const totalVoters = await Voter.count({
          where: {
            wardId: ward.id,
            status: { [Op.ne]: 'deleted' }
          }
        });

        const totalPotentialVoters = await Voter.count({
          where: {
            wardId: ward.id,
            status: { [Op.ne]: 'deleted' },
            isPotentialVoter: true
          }
        });

        const castedVoters = await VoterCast.count({
          include: [
            {
              model: Voter,
              where: { wardId: ward.id },
              attributes: []
            }
          ]
        });

        const castedPotentialVoters = await VoterCast.count({
          include: [
            {
              model: Voter,
              where: { 
                wardId: ward.id,
                isPotentialVoter: true
              },
              attributes: []
            }
          ]
        });

        const remainingVoters = totalVoters - castedVoters;
        const remainingPotentialVoters = totalPotentialVoters - castedPotentialVoters;
        const turnoutPercentage = totalVoters > 0 ? ((castedVoters / totalVoters) * 100).toFixed(2) : 0;
        const potentialVoterTurnoutPercentage = totalPotentialVoters > 0 
          ? ((castedPotentialVoters / totalPotentialVoters) * 100).toFixed(2) 
          : 0;

        return {
          wardId: ward.id,
          wardName: ward.wardName,
          wardCode: ward.code,
          totalVoters,
          castedVoters,
          remainingVoters,
          turnoutPercentage,
          totalPotentialVoters,
          castedPotentialVoters,
          remainingPotentialVoters,
          potentialVoterTurnoutPercentage
        };
      })
    );

    // Calculate overall stats
    const overallTotalVoters = await Voter.count({
      where: { status: { [Op.ne]: 'deleted' } }
    });

    const overallTotalPotentialVoters = await Voter.count({
      where: { 
        status: { [Op.ne]: 'deleted' },
        isPotentialVoter: true
      }
    });

    const overallCastedVoters = await VoterCast.count();

    const overallCastedPotentialVoters = await VoterCast.count({
      include: [
        {
          model: Voter,
          where: { isPotentialVoter: true },
          attributes: []
        }
      ]
    });

    const overallRemainingVoters = overallTotalVoters - overallCastedVoters;
    const overallRemainingPotentialVoters = overallTotalPotentialVoters - overallCastedPotentialVoters;
    const overallTurnoutPercentage = overallTotalVoters > 0 
      ? ((overallCastedVoters / overallTotalVoters) * 100).toFixed(2) 
      : 0;
    const overallPotentialVoterTurnoutPercentage = overallTotalPotentialVoters > 0
      ? ((overallCastedPotentialVoters / overallTotalPotentialVoters) * 100).toFixed(2)
      : 0;

    return {
      overall: {
        totalVoters: overallTotalVoters,
        castedVoters: overallCastedVoters,
        remainingVoters: overallRemainingVoters,
        turnoutPercentage: overallTurnoutPercentage,
        totalPotentialVoters: overallTotalPotentialVoters,
        castedPotentialVoters: overallCastedPotentialVoters,
        remainingPotentialVoters: overallRemainingPotentialVoters,
        potentialVoterTurnoutPercentage: overallPotentialVoterTurnoutPercentage
      },
      wardWise: wardStats
    };
  }
}

module.exports = VoterCastService;
