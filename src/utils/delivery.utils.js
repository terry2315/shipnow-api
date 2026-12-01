import { DELIVERY_STATUS } from '../constants/delivery.constants.js';

const DELIVERY_TRANSITIONS = Object.freeze({
    [DELIVERY_STATUS.PENDING]: [
        DELIVERY_STATUS.ASSIGNED,
        DELIVERY_STATUS.CANCELLED
    ],
    [DELIVERY_STATUS.ASSIGNED]: [
        DELIVERY_STATUS.PICKED_UP,
        DELIVERY_STATUS.CANCELLED
    ],
    [DELIVERY_STATUS.PICKED_UP]: [
        DELIVERY_STATUS.IN_TRANSIT,
        DELIVERY_STATUS.CANCELLED
    ],
    [DELIVERY_STATUS.IN_TRANSIT]: [
        DELIVERY_STATUS.DELIVERED,
        DELIVERY_STATUS.CANCELLED
    ],
    [DELIVERY_STATUS.DELIVERED]: [],
    [DELIVERY_STATUS.CANCELLED]: []
});

export const isValidDeliveryStatus = (status) => {
    return Object.values(DELIVERY_STATUS).includes(status);
};

export const isValidDeliveryTransition = (currentStatus, newStatus) => {
    return DELIVERY_TRANSITIONS[currentStatus]?.includes(newStatus) ?? false;
};