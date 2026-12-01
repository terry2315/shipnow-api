import {
    createDeliveryRepository,
    getAllDeliveriesRepository,
    getDeliveryByIdRepository,
    getDeliveryByOrderRepository,
    updateDeliveryRepository,
    deleteDeliveryRepository
} from '../repositories/delivery.repository.js';

import { getOrderByIdRepository } from '../repositories/order.repository.js';
import { getUserByIdRepository } from '../repositories/user.repository.js';
import { DELIVERY_STATUS } from '../constants/delivery.constants.js';
import { ROLES } from '../constants/roles.constants.js';
import { ERROR_DICTIONARY } from '../errors/errorDictionary.js';
import { createError } from '../utils/createError.js';
import { validateId } from '../utils/validateId.js';
import {
    isValidDeliveryStatus,
    isValidDeliveryTransition
} from '../utils/delivery.utils.js';

export const createDeliveryService = async ({ order, courier = null }) => {
    if (!order) {
        throw createError({
            ...ERROR_DICTIONARY.INVALID_DATA,
            details: { order: 'El pedido es obligatorio' }
        });
    }

    validateId(order);

    const existingOrder = await getOrderByIdRepository(order);

    if (!existingOrder) {
        throw createError({
            ...ERROR_DICTIONARY.ORDER_NOT_FOUND
        });
    }

    const existingDelivery = await getDeliveryByOrderRepository(order);

    if (existingDelivery) {
        throw createError({
            ...ERROR_DICTIONARY.DELIVERY_ALREADY_EXISTS
        });
    }

    const now = new Date();
    let status = DELIVERY_STATUS.PENDING;
    let assignedAt = null;

    const trackingHistory = [{
        status: DELIVERY_STATUS.PENDING,
        timestamp: now,
        note: 'Entrega creada'
    }];

    if (courier) {
        validateId(courier);

        const courierUser = await getUserByIdRepository(courier);

        if (!courierUser) {
            throw createError({
                ...ERROR_DICTIONARY.USER_NOT_FOUND
            });
        }

        if (courierUser.role !== ROLES.COURIER) {
            throw createError({
                ...ERROR_DICTIONARY.INVALID_DATA,
                details: {
                    courier: 'El usuario seleccionado debe tener rol courier'
                }
            });
        }

        status = DELIVERY_STATUS.ASSIGNED;
        assignedAt = now;

        trackingHistory.push({
            status: DELIVERY_STATUS.ASSIGNED,
            timestamp: now,
            note: 'Courier asignado'
        });
    }

    return await createDeliveryRepository({
        order,
        courier,
        status,
        assignedAt,
        trackingHistory
    });
};

export const getAllDeliveriesService = async ({ page = 1, limit = 10 }) => {
    const parsedPage = Number(page);
    const parsedLimit = Number(limit);

    if (!Number.isInteger(parsedPage) || parsedPage < 1) {
        throw createError({
            ...ERROR_DICTIONARY.INVALID_DATA,
            details: {
                page: 'La página debe ser un número entero mayor o igual a 1'
            }
        });
    }

    if (
        !Number.isInteger(parsedLimit) ||
        parsedLimit < 1 ||
        parsedLimit > 100
    ) {
        throw createError({
            ...ERROR_DICTIONARY.INVALID_DATA,
            details: {
                limit: 'El límite debe ser un número entero entre 1 y 100'
            }
        });
    }

    return await getAllDeliveriesRepository({
        page: parsedPage,
        limit: parsedLimit
    });
};

export const getDeliveryByIdService = async (did) => {
    validateId(did);

    const delivery = await getDeliveryByIdRepository(did);

    if (!delivery) {
        throw createError({
            ...ERROR_DICTIONARY.DELIVERY_NOT_FOUND
        });
    }

    return delivery;
};

export const updateDeliveryService = async (
    did,
    { courier, status }
) => {
    validateId(did);

    const currentDelivery = await getDeliveryByIdRepository(did);

    if (!currentDelivery) {
        throw createError({
            ...ERROR_DICTIONARY.DELIVERY_NOT_FOUND
        });
    }

    if (courier === undefined && status === undefined) {
        throw createError({
            ...ERROR_DICTIONARY.INVALID_DATA,
            details: {
                body: 'Debe proporcionar courier o status para actualizar'
            }
        });
    }

    const setData = {};
    let newStatus = status;

    if (courier !== undefined) {
        validateId(courier);

        const courierUser = await getUserByIdRepository(courier);

        if (!courierUser) {
            throw createError({
                ...ERROR_DICTIONARY.USER_NOT_FOUND
            });
        }

        if (courierUser.role !== ROLES.COURIER) {
            throw createError({
                ...ERROR_DICTIONARY.INVALID_DATA,
                details: {
                    courier: 'El usuario seleccionado debe tener rol courier'
                }
            });
        }

        setData.courier = courier;

        if (
            currentDelivery.status === DELIVERY_STATUS.PENDING &&
            status === undefined
        ) {
            newStatus = DELIVERY_STATUS.ASSIGNED;
        }
    }

    let trackingEntry = null;

    if (newStatus !== undefined) {
        if (!isValidDeliveryStatus(newStatus)) {
            throw createError({
                ...ERROR_DICTIONARY.INVALID_DELIVERY_STATUS
            });
        }

        if (
            !isValidDeliveryTransition(
                currentDelivery.status,
                newStatus
            )
        ) {
            throw createError({
                ...ERROR_DICTIONARY.INVALID_DELIVERY_STATUS_TRANSITION,
                details: {
                    currentStatus: currentDelivery.status,
                    requestedStatus: newStatus
                }
            });
        }

        const effectiveCourier =
            courier !== undefined
                ? courier
                : currentDelivery.courier;

        if (
            newStatus === DELIVERY_STATUS.ASSIGNED &&
            !effectiveCourier
        ) {
            throw createError({
                ...ERROR_DICTIONARY.INVALID_DATA,
                details: {
                    courier: 'Debe asignar un courier antes de cambiar a assigned'
                }
            });
        }

        const now = new Date();

        setData.status = newStatus;

        trackingEntry = {
            status: newStatus,
            timestamp: now,
            note: `Estado actualizado a ${newStatus}`
        };

        if (newStatus === DELIVERY_STATUS.ASSIGNED) {
            setData.assignedAt = now;
        }

        if (newStatus === DELIVERY_STATUS.PICKED_UP) {
            setData.pickedUpAt = now;
        }

        if (newStatus === DELIVERY_STATUS.DELIVERED) {
            setData.deliveredAt = now;
        }
    }

    const updateData = {
        $set: setData
    };

    if (trackingEntry) {
        updateData.$push = {
            trackingHistory: trackingEntry
        };
    }

    return await updateDeliveryRepository(
        did,
        updateData
    );
};

export const deleteDeliveryService = async (did) => {
    validateId(did);

    const deletedDelivery = await deleteDeliveryRepository(did);

    if (!deletedDelivery) {
        throw createError({
            ...ERROR_DICTIONARY.DELIVERY_NOT_FOUND
        });
    }

    return deletedDelivery;
};

export const getDeliveryTrackingService = async (did) => {
    const delivery = await getDeliveryByIdService(did);

    return {
        deliveryId: delivery._id,
        order: delivery.order,
        courier: delivery.courier,
        status: delivery.status,
        trackingHistory: delivery.trackingHistory,
        assignedAt: delivery.assignedAt,
        pickedUpAt: delivery.pickedUpAt,
        deliveredAt: delivery.deliveredAt,
        createdAt: delivery.createdAt,
        updatedAt: delivery.updatedAt
    };
};