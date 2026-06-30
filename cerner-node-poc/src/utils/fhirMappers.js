'use strict';

const { VITAL_DISPLAY_NAMES } = require('../constants/fhirCodes');

function mapPatient(p) {
  const official = p.name?.find((n) => n.use === 'official') || p.name?.[0];
  const name = official
    ? [official.prefix?.join(' '), official.given?.join(' '), official.family].filter(Boolean).join(' ')
    : null;

  const mrn = p.identifier?.find(
    (id) => id.type?.coding?.some((c) => c.code === 'MR')
  )?.value || null;

  const phone = p.telecom?.find((t) => t.system === 'phone')?.value || null;

  const addr = p.address?.[0];
  const address = addr
    ? [addr.line?.join(', '), addr.city, addr.state, addr.postalCode, addr.country]
        .filter(Boolean)
        .join(', ')
    : null;

  const language = p.communication?.find((c) => c.preferred)?.language?.text ||
    p.communication?.[0]?.language?.text || null;

  return { id: p.id, name, gender: p.gender, birthDate: p.birthDate, mrn, phone, address, language };
}

function mapAllergy(a) {
  return {
    id: a.id,
    substance: a.code?.text || a.code?.coding?.[0]?.display || null,
    status: a.clinicalStatus?.coding?.[0]?.code || null,
    verificationStatus: a.verificationStatus?.coding?.[0]?.code || null,
    category: a.category?.[0] || null,
    criticality: a.criticality || null,
    reactions: a.reaction?.map((r) => ({
      substance: r.substance?.text || null,
      manifestation: r.manifestation?.map((m) => m.text || m.coding?.[0]?.display).join(', ') || null,
      severity: r.severity || null,
    })) || [],
    onsetDateTime: a.onsetDateTime || null,
    recordedDate: a.recordedDate || null,
  };
}

function mapMedication(m) {
  const dosageInstruction = m.dosageInstruction?.[0];
  return {
    id: m.id,
    name: m.medicationCodeableConcept?.text || m.medicationCodeableConcept?.coding?.[0]?.display || null,
    status: m.status || null,
    intent: m.intent || null,
    authoredOn: m.authoredOn || null,
    dosage: dosageInstruction?.text || dosageInstruction?.doseAndRate?.[0]?.doseQuantity
      ? `${dosageInstruction.doseAndRate[0].doseQuantity.value} ${dosageInstruction.doseAndRate[0].doseQuantity.unit}`
      : null,
    requester: m.requester?.display || null,
  };
}

function mapCondition(c) {
  return {
    id: c.id,
    code: c.code?.text || c.code?.coding?.[0]?.display || null,
    codeValue: c.code?.coding?.[0]?.code || null,
    clinicalStatus: c.clinicalStatus?.coding?.[0]?.code || null,
    verificationStatus: c.verificationStatus?.coding?.[0]?.code || null,
    category: c.category?.[0]?.text || c.category?.[0]?.coding?.[0]?.display || null,
    severity: c.severity?.text || null,
    onsetDateTime: c.onsetDateTime || c.onsetPeriod?.start || null,
    abatementDateTime: c.abatementDateTime || null,
    recordedDate: c.recordedDate || null,
  };
}

function mapObservation(o) {
  const loincCode = o.code?.coding?.find((c) => c.system === 'http://loinc.org')?.code || null;
  return {
    id: o.id,
    code: loincCode,
    display: o.code?.text || o.code?.coding?.[0]?.display || null,
    status: o.status || null,
    category: o.category?.[0]?.coding?.[0]?.code || null,
    effectiveDateTime: o.effectiveDateTime || o.effectivePeriod?.start || null,
    valueQuantity: o.valueQuantity
      ? { value: o.valueQuantity.value, unit: o.valueQuantity.unit }
      : null,
    valueString: o.valueString || null,
    valueCodeableConcept: o.valueCodeableConcept?.text || null,
    components: o.component?.map((comp) => ({
      display: comp.code?.text || comp.code?.coding?.[0]?.display || null,
      value: comp.valueQuantity ? `${comp.valueQuantity.value} ${comp.valueQuantity.unit}` : null,
    })) || [],
  };
}

function mapVital(o) {
  const loincCode = o.code?.coding?.find((c) => c.system === 'http://loinc.org')?.code;
  return {
    id: o.id,
    type: VITAL_DISPLAY_NAMES[loincCode] || o.code?.text || o.code?.coding?.[0]?.display || null,
    code: loincCode || null,
    status: o.status || null,
    effectiveDateTime: o.effectiveDateTime || o.effectivePeriod?.start || null,
    value: o.valueQuantity ? `${o.valueQuantity.value} ${o.valueQuantity.unit}` : null,
    components: o.component?.map((comp) => ({
      type: comp.code?.text || comp.code?.coding?.[0]?.display || null,
      value: comp.valueQuantity ? `${comp.valueQuantity.value} ${comp.valueQuantity.unit}` : null,
    })) || [],
  };
}

function mapEncounter(e) {
  return {
    id: e.id,
    status: e.status || null,
    class: e.class?.display || e.class?.code || null,
    type: e.type?.[0]?.text || e.type?.[0]?.coding?.[0]?.display || null,
    subject: e.subject?.display || null,
    participant: e.participant?.map((p) => p.individual?.display).filter(Boolean).join(', ') || null,
    start: e.period?.start || null,
    end: e.period?.end || null,
    reasonCode: e.reasonCode?.[0]?.text || e.reasonCode?.[0]?.coding?.[0]?.display || null,
    location: e.location?.[0]?.location?.display || null,
    serviceProvider: e.serviceProvider?.display || null,
  };
}

function mapAppointment(a) {
  return {
    id: a.id,
    status: a.status || null,
    serviceType: a.serviceType?.[0]?.text || a.serviceType?.[0]?.coding?.[0]?.display || null,
    specialty: a.specialty?.[0]?.text || a.specialty?.[0]?.coding?.[0]?.display || null,
    appointmentType: a.appointmentType?.text || null,
    start: a.start || null,
    end: a.end || null,
    minutesDuration: a.minutesDuration || null,
    comment: a.comment || null,
    participants: a.participant?.map((p) => ({
      actor: p.actor?.display || null,
      status: p.status || null,
    })) || [],
  };
}

function mapDiagnosticReport(d) {
  return {
    id: d.id,
    status: d.status || null,
    category: d.category?.[0]?.text || d.category?.[0]?.coding?.[0]?.display || null,
    code: d.code?.text || d.code?.coding?.[0]?.display || null,
    effectiveDateTime: d.effectiveDateTime || d.effectivePeriod?.start || null,
    issued: d.issued || null,
    conclusion: d.conclusion || null,
    performer: d.performer?.map((p) => p.display).filter(Boolean).join(', ') || null,
  };
}

function mapProcedure(p) {
  return {
    id: p.id,
    status: p.status || null,
    code: p.code?.text || p.code?.coding?.[0]?.display || null,
    performedDateTime: p.performedDateTime || p.performedPeriod?.start || null,
    performer: p.performer?.[0]?.actor?.display || null,
    location: p.location?.display || null,
    reasonCode: p.reasonCode?.[0]?.text || p.reasonCode?.[0]?.coding?.[0]?.display || null,
    outcome: p.outcome?.text || null,
    note: p.note?.[0]?.text || null,
  };
}

function mapImmunization(i) {
  return {
    id: i.id,
    status: i.status || null,
    vaccineCode: i.vaccineCode?.text || i.vaccineCode?.coding?.[0]?.display || null,
    occurrenceDateTime: i.occurrenceDateTime || null,
    primarySource: i.primarySource ?? null,
    manufacturer: i.manufacturer?.display || null,
    lotNumber: i.lotNumber || null,
    site: i.site?.text || null,
    route: i.route?.text || null,
    performer: i.performer?.[0]?.actor?.display || null,
    note: i.note?.[0]?.text || null,
  };
}

function extractBundle(bundle) {
  if (!bundle || bundle.resourceType !== 'Bundle') return [];
  return (bundle.entry || []).map((e) => e.resource).filter(Boolean);
}

module.exports = {
  mapPatient,
  mapAllergy,
  mapMedication,
  mapCondition,
  mapObservation,
  mapVital,
  mapEncounter,
  mapAppointment,
  mapDiagnosticReport,
  mapProcedure,
  mapImmunization,
  extractBundle,
};
