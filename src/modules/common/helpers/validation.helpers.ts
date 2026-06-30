import {
  MinLength,
  IsEmail,
  IsPhoneNumber,
  IsUUID,
  Max,
  Min,
  Length,
  IsString,
  IsNumber,
  ValidationOptions,
  IsBoolean,
  registerDecorator,
  ValidationArguments,
  IsNotEmpty,
  MaxLength,
  IsObject,
  IsArray,
} from 'class-validator';
import { PersonalHistory } from '../../corporate/enums/corporate.enums';
import { applyDecorators } from '@nestjs/common';
import { Transform } from 'class-transformer';

/**
 * i18n MaxLength validator
 */
export function MaxLengthWithI18n(
  max: number,
  validationOptions?: ValidationOptions,
) {
  return MaxLength(max, {
    message: 'common.VALIDATION.MAX_LENGTH',
    context: { constraint1: max },
    ...validationOptions,
  });
}

/**
 * i18n MinLength validator
 */
export function MinLengthWithI18n(
  min: number,
  validationOptions?: ValidationOptions,
) {
  return MinLength(min, {
    message: 'common.VALIDATION.MIN_LENGTH',
    context: { constraint1: min },
    ...validationOptions,
  });
}

/**
 * i18n IsEmail validator
 */
export function IsEmailWithI18n(validationOptions?: ValidationOptions) {
  return IsEmail(undefined, {
    message: 'common.VALIDATION.IS_EMAIL',
    ...validationOptions,
  });
}

/**
 * i18n IsPhoneNumber validator
 */
export function IsPhoneNumberWithI18n(validationOptions?: ValidationOptions) {
  return IsPhoneNumber(undefined, {
    message: 'common.VALIDATION.IS_PHONE_NUMBER',
    ...validationOptions,
  });
}

/**
 * i18n IsUUID validator
 */
export function IsUUIDWithI18n(validationOptions?: ValidationOptions) {
  return IsUUID(undefined, {
    message: 'common.VALIDATION.IS_UUID',
    ...validationOptions,
  });
}

export function MaxWithI18n(
  max: number,
  validationOptions?: ValidationOptions,
) {
  return Max(max, {
    message: 'common.VALIDATION.MAX',
    ...validationOptions,
    context: { constraint1: max },
  });
}

export function MinWithI18n(
  min: number,
  validationOptions?: ValidationOptions,
) {
  return Min(min, {
    message: 'common.VALIDATION.MIN',
    ...validationOptions,
    context: { constraint1: min },
  });
}

export function LengthWithI18n(
  min: number,
  max: number,
  validationOptions?: ValidationOptions,
) {
  return Length(min, max, {
    ...validationOptions,
    context: {
      constraint1: min,
      constraint2: max,
    },
  });
}

export function IsNumberWithI18n(validationOptions?: ValidationOptions) {
  return applyDecorators(
    Transform(({ value }) => Number(value)),
    IsNumber(
      {},
      {
        message: 'common.VALIDATION.IS_NUMBER',
        ...validationOptions,
      },
    ),
  );
}

export function IsStringWithI18n(validationOptions?: ValidationOptions) {
  return IsString({
    message: 'common.VALIDATION.IS_STRING',
    context: {},
    ...validationOptions,
  });
}

export function IsBooleanWithI18n(validationOptions?: ValidationOptions) {
  return IsBoolean({
    message: 'common.VALIDATION.IS_BOOLEAN',
    ...validationOptions,
  });
}

export function IsEnumWithI18n(
  entity: object,
  validationOptions?: ValidationOptions,
) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      name: 'isEnumWithI18n',
      target: object.constructor,
      propertyName,
      constraints: [entity],
      options: {
        message: 'common.VALIDATION.IS_ENUM',
        context: {
          enumValues: Object.values(entity),
        },
        ...validationOptions,
      },
      validator: {
        validate(value: any, args: ValidationArguments) {
          const enumObj = args.constraints[0];
          return Object.values(enumObj).includes(value);
        },
      },
    });
  };
}

export function IsNotEmptyWithI18n(validationOptions?: ValidationOptions) {
  return IsNotEmpty({
    message: 'common.VALIDATION.IS_NOT_EMPTY',
    ...validationOptions,
  });
}

export function IsObjectWithI18n(validationOptions?: ValidationOptions) {
  return IsObject({
    message: 'common.VALIDATION.IS_OBJECT',
    ...validationOptions,
  });
}

export function IsArrayWithI18n(validationOptions?: ValidationOptions) {
  return IsArray({
    message: 'common.VALIDATION.IS_ARRAY',
    ...validationOptions,
  });
}

export function IsPersonalHistoryRange(validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      name: 'isPersonalHistoryRange',
      target: object.constructor,
      propertyName: propertyName,
      options: {
        message: 'common.VALIDATION.IS_PERSONAL_HISTORY_RANGE',
        context: {
          enumValues: Object.values(PersonalHistory),
        },
        ...validationOptions
      },
      validator: {
        validate(value: any, args: ValidationArguments) {
          if (typeof value !== 'string') return false;

          // allow exact match to enum value
          const enumValues = Object.values(PersonalHistory);
          if (enumValues.includes(value.trim() as PersonalHistory)) return true;

          // allow range: "X - Y" where both X and Y are valid enum values
          const rangeMatch = value.trim().match(/^([\w\s]+)-\s*([\w\s]+)$/);
          if (rangeMatch) {
            const left = rangeMatch[1].trim();
            const right = rangeMatch[2].trim();
            if (
              enumValues.includes(left as PersonalHistory) &&
              enumValues.includes(right as PersonalHistory)
            ) {
              return true;
            }
          }

          return false;
        },
        defaultMessage(args: ValidationArguments) {
          return `${args.property} must be a valid personal history or a valid range (e.g. "newbie", "1_year - 5_years")`;
        },
      },
    });
  };
}
