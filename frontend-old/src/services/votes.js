import api from './api';

export const voteService = {
  castVote: (voteData) => 
    api.post('/votes', voteData),

  getResults: (electionId) => 
    api.get(`/votes/results/${electionId}`),

  checkVoteStatus: (electionId) => 
    api.get(`/votes/has-voted/${electionId}`),
};