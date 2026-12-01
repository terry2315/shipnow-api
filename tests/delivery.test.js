import request from 'supertest';
import { expect } from 'chai';
import mongoose from 'mongoose';

import app from '../src/app.js';
import { ROLES } from '../src/constants/roles.constants.js';
import { DELIVERY_STATUS } from '../src/constants/delivery.constants.js';
import { ORDER_PRIORITY } from '../src/constants/order.constants.js';

describe('Deliveries API', () => {
    let customerId;
    let courierId;
    let storeId;

    const createUser = async (suffix) => {
        const response = await request(app).post('/api/users').send({
            firstName: 'Delivery',
            lastName: 'Tester',
            email: `delivery.${suffix}.${Date.now()}@test.com`,
            password: 'Test1234'
        });

        expect(response.status).to.equal(201);
        return response.body.payload._id;
    };

    const createCourier = async () => {
        const seedResponse = await request(app).post('/api/mocks/seed?qty=1');
        expect(seedResponse.status).to.be.oneOf([200, 201]);

        const usersResponse = await request(app).get('/api/users?page=1&limit=100');
        expect(usersResponse.status).to.equal(200);

        const courier = usersResponse.body.payload.find(
            (user) => user.role === ROLES.COURIER
        );

        expect(courier).to.exist;
        return courier._id;
    };

    const createStore = async () => {
        const response = await request(app).post('/api/stores').send({
            name: `Delivery Test Store ${Date.now()}`,
            address: '100 Delivery Test Street',
            owner: customerId
        });

        expect(response.status).to.equal(201);
        return response.body.payload._id;
    };

    const createOrder = async () => {
        const response = await request(app).post('/api/orders').send({
            customer: customerId,
            store: storeId,
            items: [{ name: 'Test Package', quantity: 1, price: 50 }],
            deliveryAddress: '742 Evergreen Terrace, Springfield',
            priority: ORDER_PRIORITY.NORMAL
        });

        expect(response.status).to.equal(201);
        return response.body.payload._id;
    };

    const createDelivery = async (orderId) => {
        const response = await request(app).post('/api/deliveries').send({ order: orderId });
        expect(response.status).to.equal(201);
        return response;
    };

    before(async () => {
        customerId = await createUser('customer');
        courierId = await createCourier();
        storeId = await createStore();
    });

    describe('POST /api/deliveries', () => {
        it('debe crear una entrega correctamente', async () => {
            const orderId = await createOrder();
            const response = await request(app).post('/api/deliveries').send({ order: orderId });

            expect(response.status).to.equal(201);
            expect(response.body).to.have.property('status', 'success');
            expect(response.body.payload).to.include({
                order: orderId,
                status: DELIVERY_STATUS.PENDING
            });
            expect(response.body.payload.courier).to.equal(null);
            expect(response.body.payload.trackingHistory).to.be.an('array').with.lengthOf(1);
            expect(response.body.payload.trackingHistory[0].status).to.equal(DELIVERY_STATUS.PENDING);
        });

        it('debe responder DELIVERY_ALREADY_EXISTS cuando el pedido ya tiene una entrega', async () => {
            const orderId = await createOrder();
            await createDelivery(orderId);

            const response = await request(app).post('/api/deliveries').send({ order: orderId });

            expect(response.status).to.equal(409);
            expect(response.body).to.deep.include({
                status: 'error',
                code: 'DELIVERY_ALREADY_EXISTS'
            });
        });
    });

    describe('GET /api/deliveries', () => {
        it('debe obtener las entregas paginadas', async () => {
            const orderId = await createOrder();
            await createDelivery(orderId);

            const response = await request(app).get('/api/deliveries?page=1&limit=10');

            expect(response.status).to.equal(200);
            expect(response.body).to.have.property('status', 'success');
            expect(response.body.payload).to.be.an('array');
            expect(response.body.pagination).to.include({ page: 1, limit: 10 });
            expect(response.body.pagination).to.have.property('total');
            expect(response.body.pagination).to.have.property('totalPages');
        });

        it('debe responder INVALID_DATA cuando page es inválido', async () => {
            const response = await request(app).get('/api/deliveries?page=0&limit=10');

            expect(response.status).to.equal(400);
            expect(response.body).to.deep.include({ status: 'error', code: 'INVALID_DATA' });
            expect(response.body.details).to.have.property('page');
        });

        it('debe responder INVALID_DATA cuando limit supera 100', async () => {
            const response = await request(app).get('/api/deliveries?page=1&limit=101');

            expect(response.status).to.equal(400);
            expect(response.body).to.deep.include({ status: 'error', code: 'INVALID_DATA' });
            expect(response.body.details).to.have.property('limit');
        });
    });

    describe('GET /api/deliveries/:did', () => {
        it('debe obtener una entrega existente por ID', async () => {
            const orderId = await createOrder();
            const deliveryResponse = await createDelivery(orderId);
            const deliveryId = deliveryResponse.body.payload._id;

            const response = await request(app).get(`/api/deliveries/${deliveryId}`);

            expect(response.status).to.equal(200);
            expect(response.body).to.have.property('status', 'success');
            expect(response.body.payload._id).to.equal(deliveryId);
            expect(response.body.payload).to.have.property('order');
            expect(response.body.payload).to.have.property('trackingHistory');
        });

        it('debe responder DELIVERY_NOT_FOUND cuando la entrega no existe', async () => {
            const nonExistingId = new mongoose.Types.ObjectId();
            const response = await request(app).get(`/api/deliveries/${nonExistingId}`);

            expect(response.status).to.equal(404);
            expect(response.body).to.deep.include({
                status: 'error',
                code: 'DELIVERY_NOT_FOUND'
            });
        });
    });

    describe('PATCH /api/deliveries/:did', () => {
        it('debe asignar un courier y cambiar automáticamente a assigned', async () => {
            const orderId = await createOrder();
            const deliveryResponse = await createDelivery(orderId);
            const deliveryId = deliveryResponse.body.payload._id;

            const response = await request(app)
                .patch(`/api/deliveries/${deliveryId}`)
                .send({ courier: courierId });

            expect(response.status).to.equal(200);
            expect(response.body.payload.status).to.equal(DELIVERY_STATUS.ASSIGNED);
            expect(response.body.payload.courier).to.have.property('_id', courierId);
            expect(response.body.payload.courier).to.have.property('role', ROLES.COURIER);
            expect(response.body.payload.assignedAt).to.not.equal(null);

            const statuses = response.body.payload.trackingHistory.map((item) => item.status);

            expect(statuses).to.deep.equal([
                DELIVERY_STATUS.PENDING,
                DELIVERY_STATUS.ASSIGNED
            ]);
        });

        it('debe responder INVALID_DELIVERY_STATUS cuando el estado no existe', async () => {
            const orderId = await createOrder();
            const deliveryResponse = await createDelivery(orderId);
            const deliveryId = deliveryResponse.body.payload._id;

            const response = await request(app)
                .patch(`/api/deliveries/${deliveryId}`)
                .send({ status: 'flying' });

            expect(response.status).to.equal(400);
            expect(response.body).to.deep.include({
                status: 'error',
                code: 'INVALID_DELIVERY_STATUS'
            });
        });

        it('debe responder INVALID_DELIVERY_STATUS_TRANSITION cuando la transición no está permitida', async () => {
            const orderId = await createOrder();
            const deliveryResponse = await createDelivery(orderId);
            const deliveryId = deliveryResponse.body.payload._id;

            const response = await request(app)
                .patch(`/api/deliveries/${deliveryId}`)
                .send({ status: DELIVERY_STATUS.DELIVERED });

            expect(response.status).to.equal(400);
            expect(response.body).to.deep.include({
                status: 'error',
                code: 'INVALID_DELIVERY_STATUS_TRANSITION'
            });
            expect(response.body.details).to.deep.include({
                currentStatus: DELIVERY_STATUS.PENDING,
                requestedStatus: DELIVERY_STATUS.DELIVERED
            });
        });
    });

    describe('Delivery tracking flow', () => {
        it('debe completar el flujo de envío y registrar todo el tracking', async () => {
            const orderId = await createOrder();
            const deliveryResponse = await createDelivery(orderId);
            const deliveryId = deliveryResponse.body.payload._id;

            const assignedResponse = await request(app)
                .patch(`/api/deliveries/${deliveryId}`)
                .send({ courier: courierId });

            expect(assignedResponse.status).to.equal(200);
            expect(assignedResponse.body.payload.status).to.equal(DELIVERY_STATUS.ASSIGNED);

            const pickedUpResponse = await request(app)
                .patch(`/api/deliveries/${deliveryId}`)
                .send({ status: DELIVERY_STATUS.PICKED_UP });

            expect(pickedUpResponse.status).to.equal(200);
            expect(pickedUpResponse.body.payload.status).to.equal(DELIVERY_STATUS.PICKED_UP);

            const inTransitResponse = await request(app)
                .patch(`/api/deliveries/${deliveryId}`)
                .send({ status: DELIVERY_STATUS.IN_TRANSIT });

            expect(inTransitResponse.status).to.equal(200);
            expect(inTransitResponse.body.payload.status).to.equal(DELIVERY_STATUS.IN_TRANSIT);

            const deliveredResponse = await request(app)
                .patch(`/api/deliveries/${deliveryId}`)
                .send({ status: DELIVERY_STATUS.DELIVERED });

            expect(deliveredResponse.status).to.equal(200);
            expect(deliveredResponse.body.payload.status).to.equal(DELIVERY_STATUS.DELIVERED);
            expect(deliveredResponse.body.payload.deliveredAt).to.not.equal(null);

            const trackingResponse = await request(app)
                .get(`/api/deliveries/${deliveryId}/tracking`);

            expect(trackingResponse.status).to.equal(200);
            expect(trackingResponse.body).to.have.property('status', 'success');
            expect(trackingResponse.body.payload.deliveryId).to.equal(deliveryId);
            expect(trackingResponse.body.payload.status).to.equal(DELIVERY_STATUS.DELIVERED);

            const statuses = trackingResponse.body.payload.trackingHistory.map((item) => item.status);

            expect(statuses).to.deep.equal([
                DELIVERY_STATUS.PENDING,
                DELIVERY_STATUS.ASSIGNED,
                DELIVERY_STATUS.PICKED_UP,
                DELIVERY_STATUS.IN_TRANSIT,
                DELIVERY_STATUS.DELIVERED
            ]);

            expect(trackingResponse.body.payload.assignedAt).to.not.equal(null);
            expect(trackingResponse.body.payload.pickedUpAt).to.not.equal(null);
            expect(trackingResponse.body.payload.deliveredAt).to.not.equal(null);
        });
    });

    describe('DELETE /api/deliveries/:did', () => {
        it('debe eliminar una entrega y luego responder DELIVERY_NOT_FOUND', async () => {
            const orderId = await createOrder();
            const deliveryResponse = await createDelivery(orderId);
            const deliveryId = deliveryResponse.body.payload._id;

            const deleteResponse = await request(app).delete(`/api/deliveries/${deliveryId}`);

            expect(deleteResponse.status).to.equal(200);
            expect(deleteResponse.body).to.deep.include({
                status: 'success',
                message: 'Entrega eliminada exitosamente'
            });

            const getResponse = await request(app).get(`/api/deliveries/${deliveryId}`);

            expect(getResponse.status).to.equal(404);
            expect(getResponse.body).to.deep.include({
                status: 'error',
                code: 'DELIVERY_NOT_FOUND'
            });
        });
    });
});