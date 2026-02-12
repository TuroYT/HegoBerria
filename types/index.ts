export interface CarteItem {
  id: number
  nom: string
  prix: number
  categorie: string
}

export interface ArdoisesItem {
  id: number
  nom: string
  montant: number
}

export interface Permission {
  userId: string
  canEditArdoises: boolean
}
