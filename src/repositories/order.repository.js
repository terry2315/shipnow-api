import OrderModel from '../models/order.model.js';

export const createOrderRepository = async (data) => {
    return OrderModel.create(data);
};

export const getAllOrdersRepository = async ({ page = 1, limit = 10 }) => {

    const skip = (page - 1) * limit;

    const [orders, total] = await Promise.all([
        OrderModel
            .find()
            .populate('customer', 'firstName lastName email role')
            .populate('store', 'name address isActive')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .lean(),

        OrderModel.countDocuments()
    ]);

    return {
        orders,
        pagination: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
        }
    };
};

export const getOrderByIdRepository = async (id) => {

    return OrderModel
        .findById(id)
        .populate(
            'customer',
            'firstName lastName email role'
        )
        .populate(
            'store',
            'name address isActive'
        )
        .lean();
};

export const updateOrderRepository = async (id, data) => {

    return OrderModel
        .findByIdAndUpdate(
            id,
            data,
            {
                new: true,
                runValidators: true
            }
        )
        .populate(
            'customer',
            'firstName lastName email role'
        )
        .populate(
            'store',
            'name address isActive'
        );
};

export const deleteOrderRepository = async (id) => {

    return OrderModel
        .findByIdAndDelete(id)
        .populate(
            'customer',
            'firstName lastName email role'
        )
        .populate(
            'store',
            'name address isActive'
        );
};

export const addOrderProofRepository = async (orderId, proof) => {

    return await OrderModel.findByIdAndUpdate(
        orderId,
        {
            $push: { proofs: proof }
        },
        {
            new: true,
            runValidators: true
        }
    )
        .lean();
};