import Modal from '@/Components/Modal';
import SecondaryButton from '@/Components/SecondaryButton';
import PrimaryButton from '@/Components/PrimaryButton';

export default function ConfirmationModal({ 
    show, 
    onClose, 
    onConfirm, 
    title = 'Confirm Action', 
    message = 'Are you sure you want to proceed?',
    confirmText = 'Proceed',
    cancelText = 'Cancel',
    disabled = false
}) {
    return (
        <Modal show={show} onClose={onClose} maxWidth="md">
            <div className="p-6">
                <h2 className="text-lg font-black text-gray-900 mb-2 uppercase tracking-tighter">
                    {title}
                </h2>
                <p className="text-sm text-gray-500 mb-6 font-medium">
                    {message}
                </p>
                <div className="flex justify-end space-x-3">
                    <SecondaryButton onClick={onClose} disabled={disabled} className="rounded-xl">
                        {cancelText}
                    </SecondaryButton>
                    <PrimaryButton onClick={onConfirm} disabled={disabled} className="bg-indigo-600 hover:bg-indigo-700 rounded-xl">
                        {confirmText}
                    </PrimaryButton>
                </div>
            </div>
        </Modal>
    );
}
