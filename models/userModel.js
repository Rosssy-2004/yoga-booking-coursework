import { usersDb } from "./_db.js";

export const UserModel = {
  async create(user) {
    return usersDb.insert(user);
  },

  async findByEmail(email) {
    return usersDb.findOne({ email });
  },

  async findById(id) {
    return usersDb.findOne({ _id: id });
  },

  async listAll() {
    return usersDb.find({}).sort({ name: 1 });
  },

  async deleteById(id) {
    return usersDb.remove({ _id: id }, {});
  },

  async updateById(id, updates) {
    await usersDb.update({ _id: id }, { $set: updates });
    return this.findById(id);
  }
};