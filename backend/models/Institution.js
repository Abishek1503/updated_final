const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'institutions.json');

class Institution {
  static loadDB() {
    try {
      if (fs.existsSync(DB_PATH)) {
        const data = fs.readFileSync(DB_PATH, 'utf8');
        return JSON.parse(data);
      }
      return { institutions: [] };
    } catch (error) {
      console.error('Error loading institutions DB:', error);
      return { institutions: [] };
    }
  }

  static saveDB(db) {
    try {
      fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
      return true;
    } catch (error) {
      console.error('Error saving institutions DB:', error);
      return false;
    }
  }

  static create(institutionData) {
    try {
      const db = this.loadDB();
      const existing = db.institutions.find(inst => inst.wallet === institutionData.wallet);
      
      if (existing) {
        throw new Error('Institution already registered with this wallet');
      }

      const institution = {
        id: `inst_${Date.now()}`,
        ...institutionData,
        status: 'pending',
        rejectionReason: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      db.institutions.push(institution);
      const saved = this.saveDB(db);
      
      if (!saved) {
        throw new Error('Failed to save institution to database');
      }
      
      console.log('✅ Institution created:', institution);
      return institution;
    } catch (error) {
      console.error('Error creating institution:', error);
      throw error;
    }
  }

  static findByWallet(wallet) {
    try {
      const db = this.loadDB();
      return db.institutions.find(inst => inst.wallet === wallet);
    } catch (error) {
      console.error('Error finding institution by wallet:', error);
      return null;
    }
  }

  static findAllPending() {
    try {
      const db = this.loadDB();
      return db.institutions.filter(inst => inst.status === 'pending');
    } catch (error) {
      console.error('Error finding pending institutions:', error);
      return [];
    }
  }

  static updateStatus(wallet, status, reason = null) {
    try {
      const db = this.loadDB();
      const institution = db.institutions.find(inst => inst.wallet === wallet);
      
      if (institution) {
        institution.status = status;
        institution.updatedAt = new Date().toISOString();
        
        // Store rejection reason if provided
        if (status === 'rejected' && reason) {
          institution.rejectionReason = reason;
        }
        
        const saved = this.saveDB(db);
        
        if (saved) {
          console.log(`✅ Institution ${wallet} status updated to: ${status}`);
          return institution;
        }
      }
      
      return null;
    } catch (error) {
      console.error('Error updating institution status:', error);
      return null;
    }
  }

  static findAll() {
    try {
      const db = this.loadDB();
      return db.institutions;
    } catch (error) {
      console.error('Error finding all institutions:', error);
      return [];
    }
  }
}

module.exports = Institution;