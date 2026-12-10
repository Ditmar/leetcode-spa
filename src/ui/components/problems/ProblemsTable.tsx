import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Link from '@mui/material/Link';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';

import { DIFFICULTY_COLOR_MAP } from '../../../components/ProblemList/ProblemList.constants';
import { formatDifficultyLabel } from '../../../utils/mappers';

import { StatusIcon } from './StatusIcon';

import type { Problem } from '../../../types';

export interface ProblemsTableProps {
  problems: Problem[];
  /** Show the status column (only for logged-in users). */
  showStatus?: boolean;
}

export function ProblemsTable({ problems, showStatus = false }: ProblemsTableProps) {
  return (
    <TableContainer>
      <Table size="small" aria-label="Problems">
        <TableHead>
          <TableRow>
            {showStatus && <TableCell sx={{ width: 64 }}>Status</TableCell>}
            <TableCell sx={{ width: 72 }}>#</TableCell>
            <TableCell>Title</TableCell>
            <TableCell sx={{ width: 120 }}>Difficulty</TableCell>
            <TableCell>Tags</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {problems.map((problem) => (
            <TableRow key={problem.id} hover data-testid={`problem-row-${problem.id}`}>
              {showStatus && (
                <TableCell>
                  {problem.status ? <StatusIcon status={problem.status} /> : null}
                </TableCell>
              )}
              <TableCell>{problem.number}</TableCell>
              <TableCell>
                <Link href={`/problems/${problem.id}`} underline="hover" color="inherit">
                  {problem.title}
                </Link>
              </TableCell>
              <TableCell>
                <Chip
                  label={formatDifficultyLabel(problem.difficulty)}
                  color={DIFFICULTY_COLOR_MAP[problem.difficulty]}
                  size="small"
                  variant="outlined"
                />
              </TableCell>
              <TableCell>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                  {problem.tags.map((tag) => (
                    <Chip key={tag} label={tag} size="small" />
                  ))}
                </Box>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
