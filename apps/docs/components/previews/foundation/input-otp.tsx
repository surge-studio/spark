'use client';

import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from '@spark/registry/input-otp';

export default function InputOtpExample() {
  return (
    <InputOTP maxLength={4} aria-label="Invitation code">
      <InputOTPGroup>
        {[0, 1, 2, 3].map((index) => (
          <InputOTPSlot key={index} index={index} />
        ))}
      </InputOTPGroup>
    </InputOTP>
  );
}
