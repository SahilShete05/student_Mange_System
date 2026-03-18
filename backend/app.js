const express = require('express');
const cors = require('cors');
const Student = require('./models/Student');

const app = express();

app.use(cors());
app.use(express.json());

function isValidStudentPayload(body) {
    const { name, age, grade, mobile_No } = body;
    return (
        typeof name === 'string' &&
        Number.isFinite(Number(age)) &&
        typeof grade === 'string' &&
        typeof mobile_No === 'string' &&
        name.trim() !== '' &&
        grade.trim() !== '' &&
        mobile_No.trim() !== ''
    );
}

app.get('/', (req, res) => {
    res.send('Welcome to Student Management System API');
});

app.get('/students', async (req, res) => {
    try {
        const students = await Student.find().sort({ createdAt: -1 });
        res.status(200).json(students);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching students', error: error.message });
    }
});

app.post('/students', async (req, res) => {
    if (!isValidStudentPayload(req.body)) {
        return res.status(400).json({ message: 'Invalid student payload' });
    }

    try {
        const { name, age, grade, mobile_No } = req.body;
        const student = await Student.create({
            name: name.trim(),
            age: Number(age),
            grade: grade.trim(),
            mobile_No: mobile_No.trim(),
        });
        res.status(201).json(student);
    } catch (error) {
        res.status(400).json({ message: 'Error adding student', error: error.message });
    }
});

app.get('/students/:id', async (req, res) => {
    try {
        const student = await Student.findById(req.params.id);
        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }
        res.status(200).json(student);
    } catch (error) {
        res.status(400).json({ message: 'Error fetching student', error: error.message });
    }
});

app.put('/students/:id', async (req, res) => {
    if (!isValidStudentPayload(req.body)) {
        return res.status(400).json({ message: 'Invalid student payload' });
    }

    try {
        const { name, age, grade, mobile_No } = req.body;
        const student = await Student.findByIdAndUpdate(
            req.params.id,
            {
                name: name.trim(),
                age: Number(age),
                grade: grade.trim(),
                mobile_No: mobile_No.trim(),
            },
            { new: true, runValidators: true }
        );

        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }

        res.status(200).json(student);
    } catch (error) {
        res.status(400).json({ message: 'Error updating student', error: error.message });
    }
});

app.delete('/students/:id', async (req, res) => {
    try {
        const student = await Student.findByIdAndDelete(req.params.id);
        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }
        res.status(200).json({ message: 'Student deleted successfully' });
    } catch (error) {
        res.status(400).json({ message: 'Error deleting student', error: error.message });
    }
});

module.exports = app;
