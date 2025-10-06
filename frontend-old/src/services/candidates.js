import api from './api';

export const candidateService = {
  getCandidatesByElection: (electionId) => 
    api.get(`/candidates/election/${electionId}`),

  createCandidate: (candidateData) => 
    api.post('/candidates', candidateData),

  updateCandidate: (id, candidateData) => 
    api.put(`/candidates/${id}`, candidateData),

  deleteCandidate: (id) => 
    api.delete(`/candidates/${id}`),
};