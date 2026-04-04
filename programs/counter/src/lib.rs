use anchor_lang::prelude::*;

declare_id!("2fJk5sNw8h1Yx1myNMacBYqa5Wzahzs2XTi9f55duxue");


#[error_code]
pub enum CounterError {
    #[msg("Illegalowner")]
    IllegalOwner,
}

#[program]
pub mod counter {
    use super::*;

    pub fn initialize(ctx: Context<Initialize>) -> Result<()> {
        let counter = &mut ctx.accounts.counter;
        counter.count = 0;
        counter.owner = ctx.accounts.signer.key();
        Ok(())

    }
    pub fn increment(ctx: Context<Increment>) -> Result<()> {
        //increment count value if owner is equal to user calling function
        let counter = &mut ctx.accounts.counter;
        require_eq!(counter.owner , ctx.accounts.signer.key(), CounterError::IllegalOwner);
        counter.count+=1;
        Ok(())
}
    pub fn reset(ctx:Context<Increment>)->Result<()>{
        let counter = &mut ctx.accounts.counter;

        require_eq!(counter.owner , ctx.accounts.signer.key(), CounterError::IllegalOwner);

        counter.count = 0;
        Ok(())

    }
}

#[account]
pub struct Counter {
    pub count:u64,
    pub owner:Pubkey,

}


#[derive(Accounts)]
pub struct Initialize<'info>{

    //creating account
    //#[account(init, payer=signer, space = 8+8+32)]

    //creating account using PDA
    #[account(init, payer=signer, space = 8+8+32,
    seeds = [b"counter", signer.key().as_ref()], bump)]
    pub counter:Account<'info, Counter>,
     #[account(mut)]
    pub signer:Signer<'info>,
    pub system_program:Program<'info, System>,
}

#[derive(Accounts)]
pub struct Increment<'info>{
   // #[account(mut)]
    //pub counter:Account<'info, Counter>,
    // to accept pda account
    #[account(
    mut,
    seeds = [b"counter", signer.key().as_ref()],
    bump
)]
    pub counter:Account<'info, Counter>,
    pub signer:Signer<'info>,
}