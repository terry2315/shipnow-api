import request from 'supertest';
import { expect } from 'chai';
import app from '../src/app.js';

describe('Health API', () => {

    describe('GET /api/health', () => {

        it('debe responder el estado de la API sin exponer información sensible', async () => {

            const response = await request(app)
                .get('/api/health');

            expect(response.status)
                .to.equal(200);

            expect(response.body)
                .to.have.property(
                    'status',
                    'success'
                );

            expect(response.body)
                .to.have.property(
                    'environment'
                );

            expect(response.body)
                .to.have.property(
                    'uptime'
                );

            expect(response.body)
                .to.have.property(
                    'timestamp'
                );

            expect(response.body)
                .to.not.have.property(
                    'MONGODB_URI'
                );

            expect(response.body)
                .to.not.have.property(
                    'mongodbUri'
                );

            expect(response.body)
                .to.not.have.property(
                    'password'
                );

            expect(response.body)
                .to.not.have.property(
                    'secret'
                );

        });

    });

});