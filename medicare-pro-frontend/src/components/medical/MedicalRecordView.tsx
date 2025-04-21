import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { MedicalRecord } from "../../services/user";
import { Badge } from "../ui/badge";
import { AlertCircle, Heart, Pill, Scissors, Ruler, Scale } from "lucide-react";

interface MedicalRecordViewProps {
  medicalRecord: MedicalRecord;
}

export const MedicalRecordView: React.FC<MedicalRecordViewProps> = ({
  medicalRecord,
}) => {
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertCircle className="h-5 w-5" />
          Fișă Medicală
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <h3 className="font-semibold flex items-center gap-2">
              <Heart className="h-4 w-4" />
              Grupa de sânge
            </h3>
            <p>{medicalRecord.bloodType}</p>
          </div>

          <div className="space-y-2">
            <h3 className="font-semibold flex items-center gap-2">
              <Scale className="h-4 w-4" />
              Greutate
            </h3>
            <p>{medicalRecord.weight} kg</p>
          </div>

          <div className="space-y-2">
            <h3 className="font-semibold flex items-center gap-2">
              <Ruler className="h-4 w-4" />
              Înălțime
            </h3>
            <p>{medicalRecord.height} cm</p>
          </div>

          <div className="space-y-2">
            <h3 className="font-semibold">Vârstă</h3>
            <p>{medicalRecord.age} ani</p>
          </div>
        </div>

        {medicalRecord.allergies && medicalRecord.allergies.length > 0 && (
          <div className="space-y-2">
            <h3 className="font-semibold">Alergii</h3>
            <div className="flex flex-wrap gap-2">
              {medicalRecord.allergies.map((allergy, index) => (
                <Badge key={index} variant="destructive">
                  {allergy}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {medicalRecord.chronicConditions &&
          medicalRecord.chronicConditions.length > 0 && (
            <div className="space-y-2">
              <h3 className="font-semibold">Afecțiuni cronice</h3>
              <div className="flex flex-wrap gap-2">
                {medicalRecord.chronicConditions.map((condition, index) => (
                  <Badge key={index} variant="secondary">
                    {condition}
                  </Badge>
                ))}
              </div>
            </div>
          )}

        {medicalRecord.medications && medicalRecord.medications.length > 0 && (
          <div className="space-y-2">
            <h3 className="font-semibold flex items-center gap-2">
              <Pill className="h-4 w-4" />
              Medicamente
            </h3>
            <div className="space-y-2">
              {medicalRecord.medications.map((medication, index) => (
                <div key={index} className="pl-6 border-l-2 border-muted">
                  <p className="font-medium">{medication}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {medicalRecord.surgeries && medicalRecord.surgeries.length > 0 && (
          <div className="space-y-2">
            <h3 className="font-semibold flex items-center gap-2">
              <Scissors className="h-4 w-4" />
              Intervenții chirurgicale
            </h3>
            <div className="space-y-2">
              {medicalRecord.surgeries.map((surgery, index) => (
                <div key={index} className="pl-6 border-l-2 border-muted">
                  <p className="font-medium">{surgery}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {medicalRecord.observations && (
          <div className="space-y-2">
            <h3 className="font-semibold">Observații</h3>
            <p className="whitespace-pre-wrap">{medicalRecord.observations}</p>
          </div>
        )}

        {medicalRecord.lastUpdated && (
          <div className="text-sm text-muted-foreground">
            Ultima actualizare:{" "}
            {new Date(medicalRecord.lastUpdated).toLocaleDateString("ro-RO")}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
