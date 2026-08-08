import mongoose, { Document, Schema, Types } from 'mongoose';

export type ActivityType = 'LESSON_COMPLETED';

export interface IActivity extends Document {
  studentId: Types.ObjectId;
  courseId: Types.ObjectId;
  lessonId: Types.ObjectId;
  type: ActivityType;
  timeSpent: number;
  createdAt: Date;
}

const activitySchema = new Schema<IActivity>(
  {
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    courseId: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    lessonId: { type: Schema.Types.ObjectId, ref: 'Lesson', required: true },
    type: { type: String, enum: ['LESSON_COMPLETED'], required: true },
    timeSpent: { type: Number, required: true, min: 0 },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

activitySchema.index({ studentId: 1, createdAt: -1 });
activitySchema.index({ studentId: 1, courseId: 1 });
activitySchema.index({ studentId: 1, lessonId: 1, type: 1 });

export const Activity = mongoose.model<IActivity>('Activity', activitySchema);
