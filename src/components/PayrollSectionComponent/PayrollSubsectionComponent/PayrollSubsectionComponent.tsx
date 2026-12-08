import { EditableLabelComponent } from '../../EditableLabelComponent';
import { IconButtonComponent } from '../../IconButtonComponent';
import { TextFieldComponent } from '../../TextFieldComponent';
import { useState } from 'react';
import styles from './PayrollSubsectionComponent.module.css';
import Warning from '@mui/icons-material/WarningAmberOutlined';
import Close from '@mui/icons-material/Close';
import { ModalComponent } from '../../ModalComponent';
import { PaysheetSubsectionRepository } from '../../../repositories';
import { useAuth } from '../../../hooks';
    
type PayrollSubsectionComponentProps = {
    id: string,
    parentId: string,
    name?: string,
    percentage?: number,
};

export function PayrollSubsectionComponent({id, parentId, name = 'New Section', percentage = 0}: PayrollSubsectionComponentProps) {
    const [currentName, setCurrentName] = useState(name);
    const [currentPercentage, setCurrentPercentage] = useState(percentage);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const { firebaseUser } = useAuth();
    const repository = new PaysheetSubsectionRepository();

    const MinLength = 5;
    const MaxLength = 25;

    const handleNameChange = async (newName: string) => {
        setCurrentName(newName);

        await repository.update(parentId, id, {
            name: newName
        });
    }

    const handlePercentageChange = async ( newPercentage: string) => {
        setCurrentPercentage(Number(newPercentage));

        await repository.update(parentId, id, {
            percentage: Number(newPercentage)
        });
    }

    const removeSubsection = async () => {
        if (!firebaseUser) return;

        await repository.delete(parentId, id);
        
        setIsModalOpen(false);
    }

    return (
        <div className={styles.component}>
            <EditableLabelComponent className={styles.label} minLength={MinLength} maxLength={MaxLength} value={currentName} showActions={false} onChange={(newValue) => handleNameChange(newValue)}/>
            <div className={styles.elements}>
                <TextFieldComponent className={styles.input} placeholder='0' suffix='%' type='number' keyboardType='numeric' maxValue={100} minValue={0} value={String(currentPercentage)} onChange={(newValue) => handlePercentageChange(newValue)}/>
                <IconButtonComponent variant='ghost' color='neutral' onClick={() => setIsModalOpen(true)}>
                    <Close fontSize="small" className={styles.icon}/>
                </IconButtonComponent>
            </div>
            <ModalComponent
                isOpen={isModalOpen}
                closable
                variant='danger'
                title='Delete subsection?'
                message="This subdistribution and its percentage will be removed. You may need to rebalance the remaining values."
                secondaryButtonText='Cancel'
                primaryButtonText='Delete subsection'
                icon={<Warning/>}
                onClose={() => setIsModalOpen(false)}
                onConfirmation={removeSubsection}
                className={styles.modal}>
            </ModalComponent>
        </div>
    );
}