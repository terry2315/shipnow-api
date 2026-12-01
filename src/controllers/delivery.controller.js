import {
    createDeliveryService,
    getAllDeliveriesService,
    getDeliveryByIdService,
    updateDeliveryService,
    deleteDeliveryService,
    getDeliveryTrackingService
} from '../services/delivery.service.js';

export const createDeliveryController = async (req, res) => {
    const delivery = await createDeliveryService(req.body);

    return res.status(201).json({
        status: 'success',
        message: 'Entrega creada exitosamente',
        payload: delivery
    });
};

export const getAllDeliveriesController = async (req, res) => {
    const { page, limit } = req.query;
    const result = await getAllDeliveriesService({ page, limit });

    return res.status(200).json({
        status: 'success',
        payload: result.deliveries,
        pagination: result.pagination
    });
};

export const getDeliveryByIdController = async (req, res) => {
    const delivery = await getDeliveryByIdService(req.params.did);

    return res.status(200).json({
        status: 'success',
        payload: delivery
    });
};

export const updateDeliveryController = async (req, res) => {
    const delivery = await updateDeliveryService(
        req.params.did,
        req.body
    );

    return res.status(200).json({
        status: 'success',
        message: 'Entrega actualizada exitosamente',
        payload: delivery
    });
};

export const deleteDeliveryController = async (req, res) => {
    const delivery = await deleteDeliveryService(req.params.did);

    return res.status(200).json({
        status: 'success',
        message: 'Entrega eliminada exitosamente',
        payload: delivery
    });
};

export const getDeliveryTrackingController = async (req, res) => {
    const tracking = await getDeliveryTrackingService(req.params.did);

    return res.status(200).json({
        status: 'success',
        payload: tracking
    });
};