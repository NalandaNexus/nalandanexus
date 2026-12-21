import mongoose from 'mongoose';
const { Schema } = mongoose;
const question = new Schema({
  prompt: String, options: [String], correctIndex: Number,
}, { _id: false });
const questSchema = new Schema({
  _id: String,
  courseId: { type: Schema.Types.ObjectId, required: true, index: true },
  moduleId: { type: String, required: true },
  title: String, badge: String, xp: Number, passingScore: Number,
  status: { type: String, enum: ['draft', 'published', 'archived'], required: true },
  revision: { type: Number, required: true },
  questions: [question],
}, { timestamps: true });
questSchema.index({ courseId: 1, status: 1 });
const passSchema = new Schema({
  _id: String, userId: { type: Schema.Types.ObjectId, required: true, index: true },
  courseId: { type: Schema.Types.ObjectId, required: true },
  questId: { type: String, required: true }, moduleId: String,
  revision: Number, score: Number, xp: Number, badge: String,
}, { timestamps: true });
passSchema.index({ userId: 1, courseId: 1 });
export const NexusQuest = mongoose.model('NexusQuest', questSchema);
export const NexusQuestPass = mongoose.model('NexusQuestPass', passSchema);
