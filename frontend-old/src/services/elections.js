import api from './api';

export const electionService = {
  // Admin routes
  getAllElections: () => 
    api.get('/elections'),

  createElection: (electionData) => 
    api.post('/elections', electionData),

  updateElection: (id, electionData) => 
    api.put(`/elections/${id}`, electionData),

  deleteElection: (id) => 
    api.delete(`/elections/${id}`),

  // Student routes
  getActiveElections: () => 
    api.get('/elections/active'),
};