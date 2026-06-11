const request = require('supertest');
const app = require('../app');
const Property = require('../models/property');

// Replace the real Property model with a Jest mock
jest.mock('../models/property');

// Helper that builds a mock Mongoose chain: .populate().populate()...
// Each .populate() returns the same object (mockReturnThis)
// The final await resolves to the value we provide
const mockChain = (resolvedValue) => ({
    populate: jest.fn().mockReturnThis(),
    then: jest.fn().mockImplementation((cb) => Promise.resolve(cb(resolvedValue))),
    catch: jest.fn().mockReturnThis(),
    [Symbol.iterator]: undefined,
});

describe('GET /api/property/list', () => {
    it('200 -> with a list of properties', async () => {
        Property.find.mockReturnValue(
            mockChain([{ _id: '1', title: 'Test Property', status: 'available' }])
        );

        const res = await request(app).get('/api/property/list');

        expect(res.statusCode).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
    });
});

describe('GET /api/property/single/:propertySlug', () => {
    it('200 -> with a property when slug exists', async () => {
        // getSingleProperty uses findOne with populate chain then awaits it
        const mockProperty = {
            _id: '1',
            title: 'Test Property',
            slug: 'test-property',
            images: []
        };
        Property.findOne.mockReturnValue(
            mockChain(mockProperty)
        );

        const res = await request(app).get('/api/property/single/test-property');

        expect(res.statusCode).toBe(200);
        expect(res.body.result.slug).toBe('test-property');
    });

    it('400 -> when slug does not exist', async () => {
        Property.findOne.mockReturnValue(mockChain(null));

        const res = await request(app).get('/api/property/single/non-existent-slug');

        expect(res.statusCode).toBe(400);
    });
});

describe('GET /api/property/filter', () => {
    it('200 -> with filtered properties', async () => {
        Property.find.mockReturnValue(
            mockChain([{ _id: '1', title: 'Filtered Property', propertyFor: 'sell' }])
        );

        const res = await request(app)
            .get('/api/property/filter')
            .query({ propertyFor: 'sell' });

        expect(res.statusCode).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
    });
});
