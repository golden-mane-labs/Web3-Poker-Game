import React from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';

const PageWrapper = styled.div`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: ${({ theme }) => theme.colors.backgroundGradient};
  padding: 20px;
  text-align: center;
`;

const Title = styled.h1`
  font-size: 8rem;
  color: ${({ theme }) => theme.colors.primary};
  margin-bottom: 0;
  line-height: 1;

  @media (max-width: 768px) {
    font-size: 5rem;
  }
`;

const Subtitle = styled.h2`
  font-size: 2rem;
  color: ${({ theme }) => theme.colors.text};
  margin-bottom: 20px;

  @media (max-width: 768px) {
    font-size: 1.5rem;
  }
`;

const Message = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  margin-bottom: 30px;
  max-width: 400px;
`;

const Button = styled.button`
  background: linear-gradient(135deg, ${({ theme }) => theme.colors.primaryDark}, ${({ theme }) => theme.colors.primary});
  color: ${({ theme }) => theme.colors.secondary};
  border: none;
  padding: 14px 40px;
  font-family: ${({ theme }) => theme.fonts.heading};
  font-weight: 600;
  font-size: 1rem;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: ${({ theme }) => theme.shadows.glow};
  }
`;

function NotFound() {
  const navigate = useNavigate();

  return (
    <PageWrapper>
      <Title>404</Title>
      <Subtitle>Page Not Found</Subtitle>
      <Message>
        Looks like this hand didn't play out. Let's get you back to the table.
      </Message>
      <Button onClick={() => navigate('/')}>
        Return to Lobby
      </Button>
    </PageWrapper>
  );
}

export default NotFound;
