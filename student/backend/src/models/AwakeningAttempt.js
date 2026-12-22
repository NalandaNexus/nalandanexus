import mongoose from 'mongoose';
const { Schema } = mongoose;
// Deterministic _id from user/course/version makes initialization idempotent.
const schema = new Schema({
  _id: String,
  userId: { type: Schema.Types.ObjectId, ref:'User', required:true, index:true },
  courseId: { type: Schema.Types.ObjectId, ref:'Course', required:true, index:true },
  version: { type:String, required:true },
  revision: { type:Number, default:0 },
  records: { type:[Schema.Types.Mixed], default:[] },
  pending: { type:Schema.Types.Mixed, default:()=>({attempts:[],hintUsed:false}) },
  feedback: { type:Schema.Types.Mixed, default:null },
  completedAt: { type:Date, default:null },
}, {timestamps:true});
schema.index({courseId:1, completedAt:1});
export const AwakeningAttempt = mongoose.models.AwakeningAttempt || mongoose.model('AwakeningAttempt',schema);
