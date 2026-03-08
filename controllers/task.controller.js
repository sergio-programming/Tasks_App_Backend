import { 
    getTasksService,
    getTaskByIdService,
    getTaskByStatusService,
    createTaskService,
    updateTaskService,
    deleteTaskService,
    validateCreateTaskInput,
    validateUpdateTaskInput
} from "../services/tasks.services.js"
import { AppError } from "../helpers/app.error.js";

export const getTasks = async(req, res, next) => {
    try {
        const tasks = await getTasksService(req.user.id);

        res.status(200).json(tasks);

    } catch (error) {
        next(error);
    }
};

export const getTask = async(req, res, next) => {
    try {
        const { id } = req.params;
        const task = await getTaskByIdService(id, req.user.id);

        if (!task) {
            return res.status(200).json(null);
        }

        res.status(200).json(task);

    } catch (error) {
        next(error);
    }
};

export const getTasksByStatus = async(req, res, next) => {
    try {
        const { status } = req.params;
        const tasks = await getTaskByStatusService(status, req.user.id);

        res.status(200).json(tasks);

    } catch (error) {
        next(error);
    }
};

export const createTask = async(req, res, next) => {
    try {
        const validatedData = await validateCreateTaskInput(req.body, req.user.id);

        const newTask = await createTaskService(validatedData);

        res.status(201).json({
            message: 'La tarea se ha creado correctamente',
            task: newTask
        });

    } catch (error) {
        next(error);
    }
};

export const updateTask = async(req, res, next) => {
    try {
        const { id } = req.params;

        const validatedData = await validateUpdateTaskInput(req.body);

        const updatedTask = await updateTaskService(id, req.user.id, validatedData);

        if (!updatedTask) {
            return next(new AppError(
                'No se pudo actualizar: tarea no encontrada',
                404
            ));
        }

        return res.status(200).json({
            message : "La tarea se ha actualizado correctamente",
            task : updatedTask
        })

    } catch (error) {
        next(error);
    }
};

export const deleteTask = async(req, res, next) => {
    try {
        const { id } = req.params;

        const deletedTask = await deleteTaskService(id, req.user.id);

        if (!deletedTask) {
            return next(new AppError(
                'No se pudo eliminar: tarea no encontrada',
                404
            ));
        }

        return res.status(200).json({ 
            message : "La tarea se ha eliminado correctamente" ,
            task: deletedTask
        });

    } catch (error) {
        next(error);
    }
};