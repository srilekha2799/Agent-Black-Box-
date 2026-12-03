
import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from 'react';

type WorkspaceContextType = {
  workspaceName: string;
  setWorkspaceName: (name: string) => void;
};

const WorkspaceContext = createContext<WorkspaceContextType | undefined>(
  undefined
);

export function WorkspaceProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [workspaceName, setWorkspaceName] = useState(() => {
    return localStorage.getItem('agent-black-box-workspace')
      || 'My AI Project';
  });

  useEffect(() => {
    localStorage.setItem(
      'agent-black-box-workspace',
      workspaceName
    );
  }, [workspaceName]);

  return (
    <WorkspaceContext.Provider
      value={{ workspaceName, setWorkspaceName }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);

  if (!context) {
    throw new Error(
      'useWorkspace must be used inside WorkspaceProvider'
    );
  }

  return context;
}
