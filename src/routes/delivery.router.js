import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';

import {
    createDeliveryController,
    getAllDeliveriesController,
    getDeliveryByIdController,
    updateDeliveryController,
    deleteDeliveryController,
    getDeliveryTrackingController
} from '../controllers/delivery.controller.js';

const router = Router();

router.post('/', asyncHandler(createDeliveryController));

router.get('/', asyncHandler(getAllDeliveriesController));

router.get('/:did/tracking', asyncHandler(getDeliveryTrackingController));

router.get('/:did', asyncHandler(getDeliveryByIdController));

router.patch('/:did', asyncHandler(updateDeliveryController));

router.delete('/:did', asyncHandler(deleteDeliveryController));

export default router;