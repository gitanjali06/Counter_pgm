import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { Counter } from "../target/types/counter";

describe("counter", () => {
  // Configure the client to use the local cluster.
  anchor.setProvider(anchor.AnchorProvider.env());

  const program = anchor.workspace.counter as Program<Counter>;

  //create counter address(creates public key i.e address and private key which is used to sign when creation)
  //to manually create counter
  //const counter = anchor.web3.Keypair.generate()

  //create counter using PDA returns pda 
  const [counterPda] = anchor.web3.PublicKey.findProgramAddressSync(
    [
      Buffer.from("counter"),
      program.provider.wallet.publicKey.toBuffer(),
    ],
    program.programId
  );


  //creating otheruser
  const otherUser = anchor.web3.Keypair.generate();

  it("Is initialized!", async () => {
    // Add your test here.
    const tx = await program.methods.initialize().
      accounts({
        // mapping counter in lib.rs with its address where its to be created
        //counter:counter.publicKey,
        counter:counterPda,
        //user calling/authorizing the program i.e signer
        signer:program.provider.publicKey,
        //using solana system program to create accounts
        system_program:anchor.web3.SystemProgram.programId,

      }).rpc();

    console.log("Your transaction signature", tx);

    //fetching data from account
    const account =  await program.account.counter.fetch(counterPda);

    console.log("count:", account.count.toString());
    console.log("owner:", account.owner.toString());

  });
it("Increment counter", async () =>{
   const tx = await program.methods.increment().
      accounts({
        // mapping counter in lib.rs with its address where its to be created
        //counter:counter.publicKey,
        counter:counterPda,
        //user calling/authorizing the program i.e signer
        signer: program.provider.publicKey
      }).rpc();
    
    //fetching data from account
    const account =  await program.account.counter.fetch(counterPda);

    console.log("Updated count:", account.count.toString());
    console.log("owner:", account.owner.toString());


}

)
it("Fail for non-owner", async () => {

  // give SOL to other user
  await program.provider.connection.requestAirdrop(
    otherUser.publicKey,
    1 * anchor.web3.LAMPORTS_PER_SOL
  );

  try {
    await program.methods.increment()
      .accounts({
        //counter: counter.publicKey,
        counter:counterPda,
        signer: otherUser.publicKey,
      })
      .signers([otherUser])
      .rpc();

    console.log("Should not reach here");
  } catch (err) {
    console.log("Failed as expected");
  }


})
});
