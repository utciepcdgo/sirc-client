const fieldNames: Record<string, string> = {
  paternalSurname: 'el primer apellido',
  givenNames: 'el nombre',
  occupation: 'la ocupación',
  curp: 'la CURP',
  sex: 'el sexo',
  electorKey: 'la clave de elector',
  birthCountryId: 'el país de nacimiento',
  birthStateName: 'el estado de nacimiento',
  birthMunicipalityName: 'el municipio de nacimiento',
  birthDate: 'la fecha de nacimiento',
  addressStreet: 'la calle',
  addressNeighborhood: 'la colonia o localidad',
  addressExteriorNumber: 'el número exterior',
  previousElectionPeriod: 'el periodo anterior',
}

export function missingFieldMessage(field: string): string {
  return `Falta ${fieldNames[field] ?? 'un dato obligatorio'}.`
}
