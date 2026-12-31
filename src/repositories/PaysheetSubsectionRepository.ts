import { addDoc, collection, deleteDoc, doc, getDocs, DocumentSnapshot, onSnapshot, orderBy, query, QueryDocumentSnapshot, updateDoc } from "firebase/firestore";
import { db } from "../firebase";
import type { PaysheetSubsection, CreatePaysheetSubsection } from "../models";

export class PaysheetSubsectionRepository {
    private mapToPaysheetSubsection(snapshot: QueryDocumentSnapshot | DocumentSnapshot): PaysheetSubsection {
        const data = snapshot.data();

        return {
            id: snapshot.id,
            name: data?.name,
            percentage: data?.percentage,
            createdAt: data?.createdAt,
        };
    }

    private getCollection(sectionId: string) {
        return collection(
            db,
            'paysheet_sections',
            sectionId,
            'subsections'
        );
    }

    private getDocument(sectionId: string, subSectionId: string) {
        return doc(
            db,
            'paysheet_sections',
            sectionId,
            'subsections',
            subSectionId
        );
    }

    subscribeAll(sectionId: string, callback: (subsections: PaysheetSubsection[]) => void) {
        const q = query(
            this.getCollection(sectionId),
            orderBy("createdAt", "asc")
        );

        return onSnapshot(q, snapshot => {
            const data = snapshot.docs.map(doc =>
                this.mapToPaysheetSubsection(doc)
            );

            callback(data);
        })
    }

    async getAllBySectionId(sectionId: string): Promise<PaysheetSubsection[]> {
        const q = query(
            this.getCollection(sectionId),
            orderBy("createdAt", "asc")
        );

        const snapshot = await getDocs(q);

        return snapshot.docs.map(doc =>
            this.mapToPaysheetSubsection(doc)
        );
    }

    async create(subsection: CreatePaysheetSubsection, sectionId: string): Promise<void> {
        const { ...data } = subsection;

        await addDoc(
            this.getCollection(sectionId),
            data
        );
    }

    async update(sectionId: string, subSectionId: string, data: Partial<Pick<PaysheetSubsection,'name' | 'percentage'>>): Promise<void> {
        const subsectionRef = this.getDocument(sectionId, subSectionId);

        await updateDoc(subsectionRef, data);
    }

    async delete(sectionId: string, subSectionId: string): Promise<void> {
        const subsectionRef = this.getDocument(sectionId, subSectionId);
        
        await deleteDoc(subsectionRef);
    }
}