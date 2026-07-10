import React from 'react';
import {
  Root,
  Trigger,
  Value,
  Icon,
  Portal,
  Content,
  Viewport,
  Item,
  ItemIndicator,
  ItemText,
} from '@radix-ui/react-select';
import { ChevronDown, Check } from 'lucide-react';

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  className?: string;
  label?: string;
}

export const Select: React.FC<SelectProps> = ({
  value,
  onChange,
  options,
  placeholder = 'Select an option',
  className = '',
  label,
}) => {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <span className="label">{label}</span>
      )}

      <Root value={value} onValueChange={onChange}>
        <Trigger className="flex h-11 w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 shadow-sm transition-colors hover:bg-slate-50 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20">
          <Value placeholder={placeholder} />
          <Icon asChild>
            <ChevronDown className="h-4 w-4 text-slate-400" />
          </Icon>
        </Trigger>

        <Portal>
          <Content
            position="popper"
            className="z-50 min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-xl border border-slate-100 bg-white shadow-[0_8px_24px_rgba(0,0,0,0.12)]"
            style={{ animation: 'slideDown 0.2s ease-out' }}
          >
            <Viewport className="p-1">
              {options.map((option) => (
                <Item
                  key={option.value}
                  value={option.value}
                  className="relative flex w-full cursor-default select-none items-center rounded-lg py-2.5 pl-8 pr-3.5 text-sm text-slate-900 outline-none data-[highlighted]:bg-brand-50 data-[highlighted]:text-brand-700 transition-colors"
                >
                  <span className="absolute left-2.5 flex h-3.5 w-3.5 items-center justify-center">
                    <ItemIndicator>
                      <Check className="h-4 w-4 text-brand-600" />
                    </ItemIndicator>
                  </span>
                  <ItemText>{option.label}</ItemText>
                </Item>
              ))}
            </Viewport>
          </Content>
        </Portal>
      </Root>
    </div>
  );
};

export default Select;
