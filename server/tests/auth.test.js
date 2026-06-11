const request = require('supertest');
const app = require('../app');
const userM = require('../models/users');
const bcrypt = require('bcryptjs');

// Replace the real users model with a Jest mock.
jest.mock('../models/users');

describe('POST /api/auth/user/login', () => {
    // #1. Test case 1 for invalid credentials - missing.
    it('400 -> credentials are missing', async () => {
        const res = await request(app)
            .post('/api/auth/user/login')
            .send({ emailPhone: '', password: '' });

        expect(res.statusCode).toBe(400);
        expect(res.body.message).toBe('Provide all Credentials');
    });

    // #2. Test case 2 for no user found case
    it('401 -> user is not found', async () => {
        userM.findOne.mockReturnValue({
            where: jest.fn().mockReturnValue({ exec: jest.fn().mockResolvedValue(null) })
        });

        const res = await request(app)
            .post('/api/auth/user/login')
            .send({ emailPhone: 'notfound@test.com', password: 'password123' });

        expect(res.statusCode).toBe(401);
        expect(res.body.message).toBe('Invalid Credentials');
    });

    // #3. Test case 3 for wrong password
    it('401 -> password is incorrect', async () => {
        const hashedPassword = await bcrypt.hash('correctpassword', 10);

        userM.findOne.mockReturnValue({
            where: jest.fn().mockReturnValue({
                exec: jest.fn().mockResolvedValue({
                    _id: '123',
                    email: 'test@test.com',
                    password: hashedPassword,
                    fname: 'Test',
                    lname: 'User',
                    isAdmin: false
                })
            })
        });

        const res = await request(app)
            .post('/api/auth/user/login')
            .send({ emailPhone: 'test@test.com', password: 'wrongpassword' });

        expect(res.statusCode).toBe(401);
        expect(res.body.message).toBe('Invalid Credentials');
    });

    // #4. Test case 4 for successful login
    it('200 -> return token on successful login', async () => {
        const hashedPassword = await bcrypt.hash('correctpassword', 10);

        userM.findOne.mockReturnValue({
            where: jest.fn().mockReturnValue({
                exec: jest.fn().mockResolvedValue({
                    _id: '123',
                    email: 'test@test.com',
                    password: hashedPassword,
                    fname: 'Test',
                    lname: 'User',
                    isAdmin: false
                })
            })
        });

        const res = await request(app)
            .post('/api/auth/user/login')
            .send({ emailPhone: 'test@test.com', password: 'correctpassword' });

        expect(res.statusCode).toBe(200);
        expect(res.body.message).toBe('Login Successful');
        expect(res.body.token).toBeDefined(); // token must exist in response
    });
});

describe('POST /api/auth/user/register', () => {
    // #1. Test case 1 for successful registration
    it('200 -> successful registration', async () => {
        const mockSave = jest.fn().mockResolvedValue({ _id: 'newUserId123' });
        userM.mockImplementation(() => ({ save: mockSave }));

        const res = await request(app)
            .post('/api/auth/user/register')
            .send({
                fname: 'Michelle',
                lName: 'Doe',
                email: 'michelle@test.com',
                phoneNo: '1234567890',
                password: 'password123',
                user_type: 1
            });

        expect(res.statusCode).toBe(200);
        expect(res.body.message).toBe('User Added Successfully');
    });

    // #2. Test case 2 for save failure (e.g. duplicate email)
    it('400 -> save fails (e.g. duplicate email)', async () => {
        const mockSave = jest.fn().mockRejectedValue(new Error('Duplicate key error'));
        userM.mockImplementation(() => ({ save: mockSave }));

        const res = await request(app)
            .post('/api/auth/user/register')
            .send({
                fname: 'Michelle',
                lName: 'Doe',
                email: 'existing@test.com',
                phoneNo: '1234567890',
                password: 'password123',
                user_type: 1
            });

        expect(res.statusCode).toBe(400);
    });
});
