import DeliveryModel from '../models/delivery.model.js';

export const createDeliveryRepository = async (deliveryData) => {
    return await DeliveryModel.create(deliveryData);
};

export const getAllDeliveriesRepository = async ({ page = 1, limit = 10 }) => {
    const skip = (page - 1) * limit;

    const [deliveries, total] = await Promise.all([
        DeliveryModel
            .find()
            .populate('order', 'status total deliveryAddress priority')
            .populate('courier', 'firstName lastName email role')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .lean(),
        DeliveryModel.countDocuments()
    ]);

    return {
        deliveries,
        pagination: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
        }
    };
};

export const getDeliveryByIdRepository = async (did) => {
    return await DeliveryModel
        .findById(did)
        .populate('order', 'status total deliveryAddress priority')
        .populate('courier', 'firstName lastName email role')
        .lean();
};

export const getDeliveryByOrderRepository = async (orderId) => {
    return await DeliveryModel
        .findOne({ order: orderId })
        .lean();
};

export const updateDeliveryRepository = async (did, updateData) => {
    return await DeliveryModel
        .findByIdAndUpdate(did, updateData, {
            new: true,
            runValidators: true
        })
        .populate('order', 'status total deliveryAddress priority')
        .populate('courier', 'firstName lastName email role')
        .lean();
};

export const deleteDeliveryRepository = async (did) => {
    return await DeliveryModel
        .findByIdAndDelete(did)
        .lean();
};