import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: {
        type: String,
        enum: ['subscription_approved', 'subscription_rejected', 'system'],
        required: true
    },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    message: { type: String, required: true, trim: true, maxlength: 400 },
    link: { type: String, required: true, default: '/membership', maxlength: 200 },
    read_at: { type: Date, default: null }
}, { timestamps: true });

notificationSchema.index({ user: 1, createdAt: -1 });
notificationSchema.index({ user: 1, read_at: 1 });

export default mongoose.models.Notification
    || mongoose.model('Notification', notificationSchema);
