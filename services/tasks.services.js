import { AppError } from "../helpers/app.error.js";
import { Task, TaskStatus, TaskPriority } from "../models/task.model.js";

const MS_PER_DAY = 1000 * 60 * 60 * 24;

const calculateCalendarDaysDiff = (startDate, endDate) => {
    const startUTC = Date.UTC(
        startDate.getUTCFullYear(),
        startDate.getUTCMonth(),
        startDate.getUTCDate()
    );
    const endUTC = Date.UTC(
        endDate.getUTCFullYear(),
        endDate.getUTCMonth(),
        endDate.getUTCDate()
    );

    return Math.max(0, Math.round((endUTC - startUTC) / MS_PER_DAY));
};

export const getTasksService = async(userId) => {
    return Task.find({ user: userId }).sort({ createdAt: -1 }).lean().exec();
};

export const getTaskByIdService = async(id, userId) => {
    return Task.findOne({ _id: id, user: userId }).lean().exec();
};

export const getTaskByTitleService = async(title) => {
    return Task.findOne({ title }).lean().exec();
};

export const getTaskByStatusService = async(status, userId) => {
    return Task.find({ status, user: userId }).sort({ createdAt: -1 }).lean().exec();
};

export const createTaskService = async(body) => {
    const task = await Task.create(body);
    return task.toObject();
};

export const updateTaskService = async (id, userId, body) => {
    const taskActual = await Task.findOne({ _id: id, user: userId });

    if (!taskActual) return null;

    if (body.status === 'completed' && taskActual.status !== 'completed') {
        const now = new Date();
        body.completedAt = now;
        body.daysToComplete = calculateCalendarDaysDiff(taskActual.createdAt, now);
    }
    else if (body.status && body.status !== 'completed') {
        body.completedAt = null;
        body.daysToComplete = null;
    }

    return Task.findByIdAndUpdate(id, { $set: body }, { new: true }).lean().exec();
};

export const deleteTaskService = async(id, userId) => {
    return Task.findOneAndDelete({ _id: id, user: userId }).lean().exec();
};

export const validateCreateTaskInput = async(body, userId) => {
    const { title, description, priority } = body;

    if (!title || !description || !priority) {
        throw new AppError('Los campos requeridos son obligatorios', 400);
    }

    if (title.length < 6) {
        throw new AppError('El titulo debe tener m�nimo 6 caracteres', 400);
    }

    if (description.length < 12) {
        throw new AppError('La descripci�n debe tener m�nimo 12 caracteres', 400);
    }

    if (!TaskPriority.includes(priority)) {
        throw new AppError('Debe seleccionar una prioridad v�lida', 400);
    }

    const task = await Task.findOne({ title, user: userId });

    if (task) {
        throw new AppError('Ya existe una tarea con ese titulo');
    }

    return { title, description, priority, user: userId };
};

export const validateUpdateTaskInput = async(body) => {
    if (Object.keys(body).length === 0) {
        throw new AppError('Debe enviar al menos un campo para actualizar', 400);
    }

    if (body.title && body.title.length < 6) {
        throw new AppError('El titulo debe tener m�nimo 6 caracteres', 400);
    }

    if (body.description && body.description.length < 12) {
        throw new AppError('La descripci�n debe tener m�nimo 12 caracteres', 400);
    }

    if (body.status && !TaskStatus.includes(body.status)) {
        throw new AppError('Debe asignar un status v�lido', 400);
    }

    if (body.priority && !TaskPriority.includes(body.priority)) {
        throw new AppError('Debe asignar una prioridad v�lida', 400);
    }

    return body;
};
