import React, { useState } from 'react';
import { User, Role } from '../../types';
import { XMarkIcon } from '@heroicons/react/24/solid';

interface UserFormModalProps {
    user: User | null;
    onClose: () => void;
    onSave: (user: User) => void;
}

const UserFormModal: React.FC<UserFormModalProps> = ({ user, onClose, onSave }) => {
    const [formData, setFormData] = useState<User | null>(user);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        if (!formData) return;
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (formData) {
            onSave(formData);
        }
    };

    if (!formData) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={onClose}>
            <div className="relative bg-white dark:bg-slate-950 rounded-lg shadow-xl w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-start justify-between p-4 border-b rounded-t dark:border-slate-800">
                    <h3 className="text-xl font-semibold text-slate-900 dark:text-white">
                        Editar Usuario
                    </h3>
                    <button onClick={onClose} type="button" className="text-slate-400 bg-transparent hover:bg-slate-200 hover:text-slate-900 rounded-lg text-sm p-1.5 ml-auto inline-flex items-center dark:hover:bg-slate-800 dark:hover:text-white">
                        <XMarkIcon className="w-5 h-5"/>
                        <span className="sr-only">Cerrar modal</span>
                    </button>
                </div>
                
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div>
                        <label htmlFor="name" className="block mb-2 text-sm font-medium text-slate-900 dark:text-white">Nombre</label>
                        <input type="text" name="name" id="name" value={formData.name} readOnly className="bg-slate-100 border border-slate-300 text-slate-500 text-sm rounded-lg block w-full p-2.5 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400 cursor-not-allowed" />
                    </div>
                     <div>
                        <label htmlFor="email" className="block mb-2 text-sm font-medium text-slate-900 dark:text-white">Correo Electrónico</label>
                        <input type="email" name="email" id="email" value={formData.email} readOnly className="bg-slate-100 border border-slate-300 text-slate-500 text-sm rounded-lg block w-full p-2.5 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400 cursor-not-allowed" />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="position" className="block mb-2 text-sm font-medium text-slate-900 dark:text-white">Cargo</label>
                            <input type="text" name="position" id="position" value={formData.position} onChange={handleChange} className="bg-slate-50 border border-slate-300 text-slate-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-slate-800 dark:border-slate-700 dark:text-white" />
                        </div>
                        <div>
                            <label htmlFor="department" className="block mb-2 text-sm font-medium text-slate-900 dark:text-white">Área</label>
                            <input type="text" name="department" id="department" value={formData.department} onChange={handleChange} className="bg-slate-50 border border-slate-300 text-slate-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-slate-800 dark:border-slate-700 dark:text-white" />
                        </div>
                    </div>
                     <div>
                        <label htmlFor="phone" className="block mb-2 text-sm font-medium text-slate-900 dark:text-white">Teléfono</label>
                        <input type="text" name="phone" id="phone" value={formData.phone} onChange={handleChange} className="bg-slate-50 border border-slate-300 text-slate-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-slate-800 dark:border-slate-700 dark:text-white" />
                    </div>
                     <div>
                        <label htmlFor="role" className="block mb-2 text-sm font-medium text-slate-900 dark:text-white">Rol</label>
                        <select name="role" id="role" value={formData.role} onChange={handleChange} className="bg-slate-50 border border-slate-300 text-slate-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-slate-800 dark:border-slate-700 dark:text-white">
                            {Object.values(Role).map(r => <option key={r} value={r}>{r}</option>)}
                        </select>
                     </div>
                </form>

                <div className="flex items-center p-6 space-x-2 border-t border-slate-200 rounded-b dark:border-slate-800">
                    <button onClick={handleSubmit} type="button" className="text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800">
                        Guardar Cambios
                    </button>
                    <button onClick={onClose} type="button" className="text-slate-500 bg-white hover:bg-slate-100 focus:ring-4 focus:outline-none focus:ring-blue-300 rounded-lg border border-slate-200 text-sm font-medium px-5 py-2.5 hover:text-slate-900 focus:z-10 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-600 dark:hover:text-white dark:hover:bg-slate-700">Cancelar</button>
                </div>
            </div>
        </div>
    );
};

export default UserFormModal;
