import {
  Checkbox,
  FormControl,
  FormControlLabel,
  FormLabel,
  Radio,
  RadioGroup,
  Stack,
} from '@mui/material';
import { useId } from 'react';

export interface TestChoiceOption {
  id: string;
  label: string;
}

interface Props {
  prompt: string;
  mode: 'single' | 'multiple';
  options: readonly TestChoiceOption[];
  selected: readonly string[];
  onChange: (selected: string[]) => void;
  disabled?: boolean;
}

/** Controlled runner UI. Mapping answer IDs to the API belongs to its adapter. */
export default function TestChoiceQuestion({
  prompt,
  mode,
  options,
  selected,
  onChange,
  disabled = false,
}: Props) {
  const labelId = useId();
  const groupName = useId();
  // Preserve stable option order and never emit unknown or duplicate IDs.
  const selectedIds = options
    .filter((option) => selected.includes(option.id))
    .map((option) => option.id);
  return (
    <FormControl component="fieldset" disabled={disabled}>
      <FormLabel component="legend" id={labelId}>
        {prompt}
      </FormLabel>
      {mode === 'single' ? (
        <RadioGroup
          aria-labelledby={labelId}
          name={groupName}
          value={selectedIds[0] ?? ''}
          onChange={(_, value) => onChange([value])}
        >
          {options.map((option) => (
            <FormControlLabel
              key={option.id}
              value={option.id}
              control={<Radio />}
              label={option.label}
            />
          ))}
        </RadioGroup>
      ) : (
        <Stack>
          {options.map((option) => (
            <FormControlLabel
              key={option.id}
              label={option.label}
              control={
                <Checkbox
                  checked={selectedIds.includes(option.id)}
                  onChange={(_, checked) =>
                    onChange(
                      options
                        .filter((candidate) =>
                          candidate.id === option.id ? checked : selectedIds.includes(candidate.id)
                        )
                        .map((candidate) => candidate.id)
                    )
                  }
                />
              }
            />
          ))}
        </Stack>
      )}
    </FormControl>
  );
}
