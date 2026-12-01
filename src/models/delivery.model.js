import mongoose from 'mongoose';
import { DELIVERY_STATUS } from '../constants/delivery.constants.js';

const trackingHistorySchema = new mongoose.Schema({
    status: {
        type: String,
        enum: Object.values(DELIVERY_STATUS),
        required: true
    },
    timestamp: {
        type: Date,
        default: Date.now
    },
    note: {
        type: String,
        trim: true,
        default: ''
    }
}, { _id: false });

const deliverySchema = new mongoose.Schema({
    order: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Order',
        required: true,
        unique: true
    },
    courier: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },
    status: {
        type: String,
        enum: Object.values(DELIVERY_STATUS),
        default: DELIVERY_STATUS.PENDING
    },
    trackingHistory: {
        type: [trackingHistorySchema],
        default: []
    },
    assignedAt: {
        type: Date,
        default: null
    },
    pickedUpAt: {
        type: Date,
        default: null
    },
    deliveredAt: {
        type: Date,
        default: null
    }
}, { timestamps: true });

const DeliveryModel = mongoose.model('Delivery', deliverySchema);

export default DeliveryModel;